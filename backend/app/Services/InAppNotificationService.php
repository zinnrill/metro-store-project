<?php

namespace App\Services;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;

class InAppNotificationService
{
    /** Dipanggil di dalam transaction domain sehingga rollback juga membatalkan notifikasi. */
    public function peer(Conversation $conversation, int $actorId, string $type, string $title, string $body, array $data = []): void
    {
        $recipients = $conversation->participants()
            ->where('users.id', '<>', $actorId)
            ->where('users.status', User::STATUS_ACTIVE)
            ->whereNull('users.deactivated_at')->get();

        foreach ($recipients as $recipient) {
            $recipient->inAppNotifications()->create([
                'type' => $type,
                'title' => $title,
                'body' => $body,
                'data' => array_merge($data, [
                    'conversation_id' => (int) $conversation->id,
                    'actor_id' => $actorId,
                ]),
            ]);
        }
    }

    public function message(Conversation $conversation, Message $message): void
    {
        if ($message->sender_id === null) {
            return;
        }
        $event = match ($message->message_type) {
            Message::TYPE_TEXT => ['message_received', 'Pesan baru', 'Kamu menerima pesan baru.', []],
            Message::TYPE_OFFER => ['offer_received', 'Penawaran baru', 'Kamu menerima penawaran harga.', ['offer_id' => (int) $message->offer_id]],
            Message::TYPE_COD => ['cod_proposed', 'Usulan jadwal COD', 'Kamu menerima usulan jadwal COD.', ['cod_proposal_id' => (int) $message->cod_proposal_id]],
            default => null,
        };
        if ($event !== null) {
            [$type, $title, $body, $data] = $event;
            $this->peer($conversation, (int) $message->sender_id, $type, $title, $body, $data + ['message_id' => (int) $message->id]);
        }
    }
}
