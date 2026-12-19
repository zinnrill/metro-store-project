<?php

namespace App\Services;

use App\Exceptions\ApiException;
use App\Models\Conversation;
use App\Models\Listing;
use App\Models\NeedRequest;
use App\Models\Message;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ConversationService
{
    public function __construct(private InAppNotificationService $notifications) {}

    public function query(User $user): Builder
    {
        return Conversation::query()->forUser($user->id)
            ->with(['listing', 'needRequest', 'participants', 'latestMessage']);
    }

    public function participant(User $user, int $id): Conversation
    {
        return Conversation::query()->whereHas('participants', fn ($q) => $q->where('users.id', $user->id))->findOrFail($id);
    }

    public function assertOpen(Conversation $conversation): void
    {
        if (!$conversation->isOpenForMessages()) {
            throw new ApiException('Percakapan sudah ditutup.', 409);
        }
    }

    public function locked(User $user, int $id): Conversation
    {
        $initial = $this->participant($user, $id);
        $relation = $initial->listing_id !== null ? 'listing' : 'needRequest';
        $context = $initial->{$relation}()->lockForUpdate()->first();
        $conversation = Conversation::query()->lockForUpdate()->findOrFail($id);
        $conversation->setRelation($relation, $context);
        return $conversation;
    }

    public function open(User $user, array $data): array
    {
        return DB::transaction(function () use ($user, $data) {
            $listing = isset($data['listing_id']);
            $type = $listing ? Conversation::CONTEXT_LISTING : Conversation::CONTEXT_NEED;
            $model = $listing ? Listing::class : NeedRequest::class;
            $id = $listing ? $data['listing_id'] : $data['need_request_id'];
            $context = $model::query()->lockForUpdate()->findOrFail($id);
            if ((int) $context->user_id === (int) $user->id) {
                throw ValidationException::withMessages([($listing ? 'listing_id' : 'need_request_id') => ['Tidak dapat memulai percakapan dengan diri sendiri.']]);
            }
            if (!($listing ? $context->isAvailable() : $context->isOpen())) {
                throw new ApiException('Konteks sudah ditutup.', 409);
            }
            $context->user()->where('status', User::STATUS_ACTIVE)->whereNull('deactivated_at')->firstOrFail();
            $key = Conversation::makeKey($user->id, $context->user_id, $type, $context->id);
            $conversation = Conversation::query()->where('conversation_key', $key)->first();
            $created = !$conversation;
            if ($created) {
                $conversation = Conversation::create([
                    'listing_id' => $listing ? $context->id : null,
                    'need_request_id' => $listing ? null : $context->id,
                    'conversation_key' => $key,
                ]);
                $conversation->participants()->attach([$user->id, $context->user_id]);
            }
            return [$this->query($user)->where('conversations.id', $conversation->id)->firstOrFail(), $created];
        });
    }

    public function record(Conversation $conversation, array $data): Message
    {
        $message = $conversation->messages()->create($data);
        $conversation->touch();
        $this->notifications->message($conversation, $message);
        return $message->load(['sender', 'offer', 'codProposal']);
    }

    public function send(User $user, int $id, string $body): Message
    {
        return DB::transaction(function () use ($user, $id, $body) {
            $conversation = $this->locked($user, $id);
            $this->assertOpen($conversation);
            return $this->record($conversation, [
                'sender_id' => $user->id, 'message_type' => Message::TYPE_TEXT, 'body' => $body,
            ]);
        });
    }

    public function read(User $user, int $id): Carbon
    {
        return DB::transaction(function () use ($user, $id) {
            $conversation = $this->locked($user, $id);
            $now = now();
            // Context dan conversation sudah terkunci; locking read menghindari snapshot lama MySQL.
            $lastId = $conversation->messages()->orderByDesc('id')->lockForUpdate()->value('id') ?? 0;
            $conversation->participants()->updateExistingPivot($user->id, [
                'last_read_at' => $now,
                'last_read_message_id' => $lastId,
            ]);
            return $now;
        });
    }
}
