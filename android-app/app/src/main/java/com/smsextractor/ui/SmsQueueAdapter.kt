package com.smsextractor.ui

import android.graphics.Color
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.smsextractor.R
import com.smsextractor.model.PendingSms
import java.text.SimpleDateFormat
import java.util.*

class SmsQueueAdapter : ListAdapter<PendingSms, SmsQueueAdapter.ViewHolder>(DIFF) {

    private val fmt = SimpleDateFormat("dd MMM HH:mm", Locale.getDefault())

    inner class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvSender: TextView = view.findViewById(R.id.tvSender)
        val tvBody: TextView = view.findViewById(R.id.tvBody)
        val tvStatus: TextView = view.findViewById(R.id.tvStatus)
        val tvTime: TextView = view.findViewById(R.id.tvTime)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val v = LayoutInflater.from(parent.context).inflate(R.layout.item_sms, parent, false)
        return ViewHolder(v)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val item = getItem(position)
        holder.tvSender.text = item.sender
        holder.tvBody.text = item.rawSms.take(80) + if (item.rawSms.length > 80) "..." else ""
        holder.tvTime.text = fmt.format(Date(item.timestamp))
        holder.tvStatus.text = when (item.status) {
            "uploaded" -> "✅ Uploaded"
            "failed" -> "❌ Failed"
            else -> "⏳ Pending (retry: ${item.retryCount})"
        }
        holder.tvStatus.setTextColor(when (item.status) {
            "uploaded" -> Color.parseColor("#22c55e")
            "failed" -> Color.parseColor("#ef4444")
            else -> Color.parseColor("#f59e0b")
        })
    }

    companion object {
        val DIFF = object : DiffUtil.ItemCallback<PendingSms>() {
            override fun areItemsTheSame(a: PendingSms, b: PendingSms) = a.id == b.id
            override fun areContentsTheSame(a: PendingSms, b: PendingSms) = a == b
        }
    }
}
