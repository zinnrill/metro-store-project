<?php

namespace App\Services;

use App\Exceptions\ApiException;
use App\Models\CodProposal;
use App\Models\Listing;
use App\Models\Message;
use App\Models\NeedRequest;
use App\Models\Offer;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class DealService
{
    public function __construct(private ConversationService $chat) {}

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
            $this->chat->record($conversation, ['sender_id' => $user->id, 'message_type' => Message::TYPE_OFFER, 'body' => $offer->message, 'offer_id' => $offer->id]);
            return $offer;
        });
    }

    public function decideOffer(User $user, int $id, bool $accept): Offer
    {
        return DB::transaction(function () use ($user, $id, $accept) {
            $initial = Offer::findOrFail($id);
            $conversation = $this->chat->locked($user, $initial->conversation_id);
            $offer = $conversation->offers()->lockForUpdate()->findOrFail($id);
            if ((int) $offer->sender_id === (int) $user->id) {
                throw new ApiException('Tidak dapat menanggapi penawaran sendiri.', 403);
            }
            $this->chat->assertOpen($conversation);
            if (!$offer->isPending()) {
                throw new ApiException('Penawaran sudah tidak pending.', 409);
            }
            $offer->status = $accept ? Offer::STATUS_ACCEPTED : Offer::STATUS_REJECTED;
            $offer->save();
            if ($accept) {
                $conversation->agreed_price = $offer->price;
                $conversation->save();
                $this->chat->record($conversation, ['message_type' => Message::TYPE_SYSTEM, 'body' => 'Penawaran diterima.', 'offer_id' => $offer->id]);
            } else {
                $conversation->touch();
            }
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
                throw new ApiException('Jadwal harus di masa depan.', 422);
            }
            $conversation->codProposals()->where('status', CodProposal::STATUS_PENDING)->update(['status' => CodProposal::STATUS_COUNTERED]);
            $proposal = new CodProposal($data);
            $proposal->proposer_id = $user->id;
            $proposal->status = CodProposal::STATUS_PENDING;
            $conversation->codProposals()->save($proposal);
            $this->chat->record($conversation, ['sender_id' => $user->id, 'message_type' => Message::TYPE_COD, 'body' => $proposal->note, 'cod_proposal_id' => $proposal->id]);
            return $proposal;
        });
    }

    public function decideCod(User $user, int $id, bool $approve): array
    {
        return DB::transaction(function () use ($user, $id, $approve) {
            $initial = CodProposal::findOrFail($id);
            $conversation = $this->chat->locked($user, $initial->conversation_id);
            $proposal = $conversation->codProposals()->lockForUpdate()->findOrFail($id);
            if ((int) $proposal->proposer_id === (int) $user->id) {
                throw new ApiException('Tidak dapat menanggapi proposal sendiri.', 403);
            }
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
                $this->chat->record($conversation, ['message_type' => Message::TYPE_SYSTEM, 'body' => 'Jadwal COD disetujui.', 'cod_proposal_id' => $proposal->id]);
            } else {
                $conversation->touch();
            }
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
