package com.smsextractor.ui

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.smsextractor.BuildConfig
import com.smsextractor.R
import com.smsextractor.databinding.ActivityMainBinding
import com.smsextractor.db.AppDatabase
import com.smsextractor.model.PendingSms
import com.smsextractor.service.SmsUploadWorker
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var adapter: SmsQueueAdapter

    private val permissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { results ->
        val granted = results.all { it.value }
        if (granted) {
            showPermissionStatus(true)
            SmsUploadWorker.schedulePeriodicSync(this)
        } else {
            showPermissionStatus(false)
            Toast.makeText(this, "SMS permission required to detect bank transactions", Toast.LENGTH_LONG).show()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        setupUI()
        checkPermissions()
        observeQueue()

        SmsUploadWorker.schedulePeriodicSync(this)
    }

    private fun setupUI() {
        binding.tvServerUrl.text = "Server: ${BuildConfig.SERVER_URL}"

        adapter = SmsQueueAdapter()
        binding.rvQueue.layoutManager = LinearLayoutManager(this)
        binding.rvQueue.adapter = adapter

        binding.btnSync.setOnClickListener {
            SmsUploadWorker.enqueueNow(this)
            Toast.makeText(this, "Sync triggered", Toast.LENGTH_SHORT).show()
        }

        binding.btnPermission.setOnClickListener { requestPermissions() }
    }

    private fun checkPermissions() {
        val hasReceive = ContextCompat.checkSelfPermission(this, Manifest.permission.RECEIVE_SMS) == PackageManager.PERMISSION_GRANTED
        val hasRead = ContextCompat.checkSelfPermission(this, Manifest.permission.READ_SMS) == PackageManager.PERMISSION_GRANTED
        showPermissionStatus(hasReceive && hasRead)

        if (!hasReceive || !hasRead) requestPermissions()
    }

    private fun requestPermissions() {
        permissionLauncher.launch(arrayOf(
            Manifest.permission.RECEIVE_SMS,
            Manifest.permission.READ_SMS
        ))
    }

    private fun showPermissionStatus(granted: Boolean) {
        binding.tvPermStatus.text = if (granted) "✅ SMS Permission Granted" else "❌ SMS Permission Required"
        binding.tvPermStatus.setTextColor(
            if (granted) getColor(R.color.green) else getColor(R.color.red)
        )
        binding.btnPermission.isEnabled = !granted
    }

    private fun observeQueue() {
        val dao = AppDatabase.getInstance(this).pendingSmsDao()
        lifecycleScope.launch {
            dao.getAllFlow().collectLatest { list ->
                adapter.submitList(list)
                binding.tvQueueCount.text = "Queue: ${list.count { it.status == "pending" }} pending · ${list.count { it.status == "uploaded" }} uploaded"
            }
        }
    }
}
