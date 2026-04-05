package com.smsextractor.service

import android.content.Context
import android.util.Log
import androidx.work.*
import com.smsextractor.db.AppDatabase
import com.smsextractor.network.ApiClient
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.util.concurrent.TimeUnit

class SmsUploadWorker(ctx: Context, params: WorkerParameters) : CoroutineWorker(ctx, params) {

    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        val dao = AppDatabase.getInstance(applicationContext).pendingSmsDao()
        val pending = dao.getPending()

        if (pending.isEmpty()) return@withContext Result.success()

        Log.d(TAG, "Uploading ${pending.size} pending SMS")
        var allSuccess = true

        for (sms in pending) {
            val success = ApiClient.extractSms(sms.rawSms, sms.sender, sms.timestamp)
            if (success) {
                dao.updateStatus(sms.id, "uploaded")
                Log.d(TAG, "SMS ${sms.id} uploaded")
            } else {
                allSuccess = false
                dao.updateStatus(sms.id, if (sms.retryCount >= MAX_RETRIES) "failed" else "pending")
                Log.w(TAG, "SMS ${sms.id} upload failed (retry ${sms.retryCount})")
            }
        }

        // Clean up old uploaded records (>7 days)
        dao.cleanUploaded(System.currentTimeMillis() - 7 * 24 * 60 * 60 * 1000L)

        if (allSuccess) Result.success() else Result.retry()
    }

    companion object {
        private const val TAG = "SmsUploadWorker"
        private const val MAX_RETRIES = 5
        private const val WORK_NAME = "sms_upload_work"

        fun enqueueNow(context: Context) {
            val request = OneTimeWorkRequestBuilder<SmsUploadWorker>()
                .setConstraints(
                    Constraints.Builder()
                        .setRequiredNetworkType(NetworkType.CONNECTED)
                        .build()
                )
                .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 30, TimeUnit.SECONDS)
                .build()

            WorkManager.getInstance(context)
                .enqueueUniqueWork(WORK_NAME, ExistingWorkPolicy.KEEP, request)
        }

        fun schedulePeriodicSync(context: Context) {
            val request = PeriodicWorkRequestBuilder<SmsUploadWorker>(15, TimeUnit.MINUTES)
                .setConstraints(
                    Constraints.Builder()
                        .setRequiredNetworkType(NetworkType.CONNECTED)
                        .build()
                )
                .build()

            WorkManager.getInstance(context)
                .enqueueUniquePeriodicWork(
                    "sms_periodic_sync",
                    ExistingPeriodicWorkPolicy.KEEP,
                    request
                )
        }
    }
}
