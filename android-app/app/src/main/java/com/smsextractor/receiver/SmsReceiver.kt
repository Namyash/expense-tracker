package com.smsextractor.receiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony
import android.util.Log
import com.smsextractor.db.AppDatabase
import com.smsextractor.model.PendingSms
import com.smsextractor.service.SmsUploadWorker
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class SmsReceiver : BroadcastReceiver() {

    companion object {
        private const val TAG = "SmsReceiver"
    }

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Telephony.Sms.Intents.SMS_RECEIVED_ACTION) return

        val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent) ?: return

        // Group multipart SMS by originating address
        val grouped = mutableMapOf<String, StringBuilder>()
        for (msg in messages) {
            val sender = msg.originatingAddress ?: continue
            grouped.getOrPut(sender) { StringBuilder() }.append(msg.messageBody)
        }

        for ((sender, bodyBuilder) in grouped) {
            val body = bodyBuilder.toString()

            // No pre-filtering — every SMS is forwarded to the backend.
            // The LLM on the server decides whether it's a financial transaction.
            Log.d(TAG, "SMS received from $sender: ${body.take(60)}...")

            // Save to local DB for reliable delivery
            val pendingSms = PendingSms(
                rawSms = body,
                sender = sender,
                timestamp = System.currentTimeMillis()
            )

            CoroutineScope(Dispatchers.IO).launch {
                try {
                    AppDatabase.getInstance(context).pendingSmsDao().insert(pendingSms)
                    Log.d(TAG, "SMS saved to local queue, triggering upload")
                    SmsUploadWorker.enqueueNow(context)
                } catch (e: Exception) {
                    Log.e(TAG, "Failed to save SMS to queue: ${e.message}")
                }
            }
        }
    }
}
