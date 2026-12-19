<?php

namespace App\Services;

use App\Exceptions\ApiException;
use App\Models\CodProposal;
use App\Models\Listing;
use App\Models\Message;
use App\Models\NeedRequest;
use App\Models\Offer;
use App\Models\User;
use App\Support\Format;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class DealService
{
    public function __construct(private ConversationService $chat, private InAppNotificationService $notifications) {}

    public function offer(User $user, int $id, array $data): Offer
    {
        return DB::transaction(function () use ($user, $id, $data) {
            $conversation = $this->chat->locked($user, $id);
            $this->chat->assertOpen($conversation);
            $conversation->offers()->where('status', Offer::STATUS_PENDING)->update(['status' => Offer::STATUS_COUNTERED]);
            $conversation->codProposals()->where('status', CodProposal::STATUS_PENDING)->update(['status' => CodProposal::STATUS_COUNTERED]);
            $conversation->agreed_price = null;
            $conversation->save();
            $offer = new Offer($data);
            $offer->sender_id = $user->id;
            $offer->status = Offer::STATUS_PENDING;
            $conversation->offers()->save($offer);
            $this->chat->record($conversation, ['sender_id' => $user->id, 'message_type' => Message::TYPE_OFFER, 'body' => null, 'offer_id' => $offer->id]);
            return $offer;
        });
    }

    public function decideOffer(User $user, int $id, bool $accept): Offer
    {
        return DB::transaction(function () use ($user, $id, $accept) {
            $initial = Offer::findOrFail($id);
            $conversation = $this->chat->locked($user, $initial->conversation_id);
            $offer = $conversation->offers()->lockForUpdate()->findOrFail($id);
            Gate::forUser($user)->authorize('respond', $offer);
            $this->chat->assertOpen($conversation);
            if (!$offer->isPending()) {
                throw new ApiException('Penawaran sudah tidak pending.', 409);
            }
            $offer->status = $accept ? Offer::STATUS_ACCEPTED : Offer::STATUS_REJECTED;
            $offer->save();
            if ($accept) {
                $conversation->agreed_price = $offer->price;
                $conversation->save();
                $this->chat->record($conversation, ['message_type' => Message::TYPE_SYSTEM, 'body' => 'Harga disepakati: Rp'.number_format(Format::rupiah($offer->price), 0, ',', '.').'.']);
            } else {
                $conversation->touch();
            }
            $this->notifications->peer($conversation, (int) $user->id,
                $accept ? 'offer_accepted' : 'offer_rejected',
                $accept ? 'Penawaran disetujui' : 'Penawaran ditolak',
                $accept ? 'Penawaran harga kamu disetujui.' : 'Penawaran harga kamu ditolak.',
                ['offer_id' => (int) $offer->id]);
            return $offer;
        });
    }

    public function propose(User $user, int $id, array $data): CodProposal
    {
        return DB::transaction(function () use ($user, $id, $data) {
            $conversation = $this->chat->locked($user, $id);
            $this->chat->assertOpen($conversation);
            if ($conversation->agreed_price === null) {
                throw new ApiException('Harga harus disepakati terlebih dahulu.', 409);
            }
            $data['scheduled_at'] = Carbon::parse($data['scheduled_at'], 'UTC')->utc();
            if (!$data['scheduled_at']->isFuture()) {
                throw ValidationException::withMessages(['scheduled_at' => ['Jadwal harus di masa depan.']]);
            }
            $conversation->codProposals()->where('status', CodProposal::STATUS_PENDING)->update(['status' => CodProposal::STATUS_COUNTERED]);
            $proposal = new CodProposal($data);
            $proposal->proposer_id = $user->id;
            $proposal->status = CodProposal::STATUS_PENDING;
            $conversation->codProposals()->save($proposal);
            $this->chat->record($conversation, ['sender_id' => $user->id, 'message_type' => Message::TYPE_COD, 'body' => null, 'cod_proposal_id' => $proposal->id]);
            return $proposal;
        });
    }

    public function decideCod(User $user, int $id, bool $approve): array
    {
        return DB::transaction(function () use ($user, $id, $approve) {
            $initial = CodProposal::findOrFail($id);
            $conversation = $this->chat->locked($user, $initial->conversation_id);
            $proposal = $conversation->codProposals()->lockForUpdate()->findOrFail($id);
            Gate::forUser($user)->authorize('respond', $proposal);
            $this->chat->assertOpen($conversation);
            if (!$proposal->isPending() || $conversation->agreed_price === null) {
                throw new ApiException('Proposal tidak dapat diproses.', 409);
            }
            $context = $conversation->context();
            if ($approve && !$proposal->scheduled_at->isFuture()) {
                throw new ApiException('Jadwal sudah lewat.', 409);
            }
            $proposal->status = $approve ? CodProposal::STATUS_ACCEPTED : CodProposal::STATUS_REJECTED;
            $proposal->save();
            if ($approve) {
                $context->status = $context instanceof Listing ? Listing::STATUS_COMPLETED : NeedRequest::STATUS_FULFILLED;
                $context->save();
                $this->chat->record($conversation, ['message_type' => Message::TYPE_SYSTEM, 'body' => 'Jadwal COD disetujui.']);
            } else {
                $conversation->touch();
            }
            $this->notifications->peer($conversation, (int) $user->id,
                $approve ? 'cod_approved' : 'cod_rejected',
                $approve ? 'Jadwal COD disetujui' : 'Jadwal COD ditolak',
                $approve ? 'Jadwal COD disetujui dan iklan ditandai selesai.' : 'Usulan jadwal COD kamu ditolak.',
                ['cod_proposal_id' => (int) $proposal->id, 'context_status' => $context->status]);
            return [$proposal, $context->status];
        });
    }

    public function schedules(User $user, ?string $month)
    {
        $start = $month ? Carbon::createFromFormat('!Y-m', $month, 'Asia/Jakarta')->startOfMonth() : now('Asia/Jakarta')->startOfMonth();
        $end = $start->copy()->addMonth();
        return CodProposal::query()->where('status', CodProposal::STATUS_ACCEPTED)
            ->where('scheduled_at', '>=', $start->copy()->utc())->where('scheduled_at', '<', $end->utc())
            ->whereHas('conversation.participants', fn ($q) => $q->where('users.id', $user->id))
            ->with(['conversation.listing', 'conversation.needRequest', 'conversation.participants'])
            ->orderBy('scheduled_at')->orderBy('id')->get();
    }
}
