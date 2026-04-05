package com.smsextractor.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "pending_sms")
data class PendingSms(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val rawSms: String,
    val sender: String,
    val timestamp: Long = System.currentTimeMillis(),
    val retryCount: Int = 0,
    val status: String = "pending" // pending | uploaded | failed
)
