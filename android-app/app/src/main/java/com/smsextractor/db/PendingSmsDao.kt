package com.smsextractor.db

import androidx.room.*
import com.smsextractor.model.PendingSms
import kotlinx.coroutines.flow.Flow

@Dao
interface PendingSmsDao {
    @Insert
    suspend fun insert(sms: PendingSms): Long

    @Query("SELECT * FROM pending_sms WHERE status = 'pending' ORDER BY timestamp ASC LIMIT 20")
    suspend fun getPending(): List<PendingSms>

    @Query("SELECT * FROM pending_sms ORDER BY timestamp DESC")
    fun getAllFlow(): Flow<List<PendingSms>>

    @Query("UPDATE pending_sms SET status = :status, retryCount = retryCount + 1 WHERE id = :id")
    suspend fun updateStatus(id: Long, status: String)

    @Query("DELETE FROM pending_sms WHERE status = 'uploaded' AND timestamp < :before")
    suspend fun cleanUploaded(before: Long)
}
