package com.smsextractor.network

import android.util.Log
import com.smsextractor.BuildConfig
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.io.IOException
import java.util.concurrent.TimeUnit

object ApiClient {
    private const val TAG = "ApiClient"

    private val client = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(30, TimeUnit.SECONDS)
        .writeTimeout(15, TimeUnit.SECONDS)
        .build()

    private val JSON = "application/json; charset=utf-8".toMediaType()

    /**
     * Send SMS to backend for extraction.
     * @return true if server accepted (200/201/422), false on network/server error
     */
    fun extractSms(rawSms: String, sender: String, timestamp: Long): Boolean {
        val body = JSONObject().apply {
            put("raw_sms", rawSms)
            put("sender", sender)
            put("timestamp", java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", java.util.Locale.US).apply {
                timeZone = java.util.TimeZone.getTimeZone("UTC")
            }.format(java.util.Date(timestamp)))
        }

        val request = Request.Builder()
            .url("${BuildConfig.SERVER_URL}/api/extract")
            .post(body.toString().toRequestBody(JSON))
            .build()

        return try {
            client.newCall(request).execute().use { response ->
                val code = response.code
                Log.d(TAG, "Extract response: $code")
                // 201 = extracted, 200 = duplicate, 422 = unprocessable — all mean server received it
                code in 200..422
            }
        } catch (e: IOException) {
            Log.w(TAG, "Network error: ${e.message}")
            false
        }
    }
}
