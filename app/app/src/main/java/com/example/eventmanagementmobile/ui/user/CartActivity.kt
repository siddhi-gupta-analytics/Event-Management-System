package com.example.eventmanagementmobile.ui.user

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.example.eventmanagementmobile.utils.errorMessage
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.eventmanagementmobile.data.api.ApiClient
import com.example.eventmanagementmobile.data.model.CartItem
import com.example.eventmanagementmobile.data.pref.SharedPrefManager
import com.example.eventmanagementmobile.databinding.ActivityCartBinding
import com.example.eventmanagementmobile.ui.adapter.CartAdapter
import kotlinx.coroutines.launch

class CartActivity : AppCompatActivity() {

    private lateinit var binding: ActivityCartBinding
    private lateinit var cartAdapter: CartAdapter
    private lateinit var sharedPrefManager: SharedPrefManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        binding = ActivityCartBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sharedPrefManager = SharedPrefManager(this)

        setupRecyclerView()
        setupTopBar()
        fetchCart()
    }

    private fun setupRecyclerView() {
        cartAdapter = CartAdapter(
            items = emptyList(),

            onRemoveClick = { item ->
                removeFromCart(item)
            },

            onItemClick = { item ->
                val intent = Intent(this, EventDetailsActivity::class.java)
                intent.putExtra("EVENT_ID", item.id)
                startActivity(intent)
            }
        )

        binding.rvCartItems.apply {
            layoutManager = LinearLayoutManager(this@CartActivity)
            adapter = cartAdapter
        }
    }

    private fun setupTopBar() {
        binding.btnBack.setOnClickListener {
            finish()
        }

        binding.btnClearCart.setOnClickListener {
            clearCart()
        }
    }

    private fun fetchCart() {
        val token = sharedPrefManager.getToken()

        if (token.isNullOrBlank()) {
            Toast.makeText(this, "Please login again.", Toast.LENGTH_LONG).show()
            finish()
            return
        }

        binding.progressBar.visibility = View.VISIBLE
        binding.tvEmpty.visibility = View.GONE

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.getCart("Bearer $token")
                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    showItems(body.cart?.items ?: emptyList())
                } else {
                    showItems(emptyList())
                    binding.tvEmpty.text = body?.message ?: response.errorMessage("Unable to load cart.")
                    binding.tvEmpty.visibility = View.VISIBLE
                }
            } catch (error: Exception) {
                showItems(emptyList())
                binding.tvEmpty.text = "Connection error. Please make sure the backend is running."
                binding.tvEmpty.visibility = View.VISIBLE
            } finally {
                binding.progressBar.visibility = View.GONE
            }
        }
    }

    private fun showItems(items: List<CartItem>) {
        cartAdapter.updateItems(items)

        binding.tvCartCount.text =
            "${items.size} item${if (items.size == 1) "" else "s"} in cart"

        binding.tvEmpty.visibility = if (items.isEmpty()) View.VISIBLE else View.GONE
        binding.rvCartItems.visibility = if (items.isEmpty()) View.GONE else View.VISIBLE

        if (items.isEmpty() && binding.tvEmpty.text.isBlank()) {
            binding.tvEmpty.text = "Your cart is empty"
        }

        binding.btnClearCart.visibility = if (items.isEmpty()) View.GONE else View.VISIBLE
    }

    private fun removeFromCart(item: CartItem) {
        val token = sharedPrefManager.getToken() ?: return

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.removeFromCart("Bearer $token", item.id)
                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    Toast.makeText(this@CartActivity, "Removed from cart", Toast.LENGTH_SHORT).show()
                    fetchCart()
                } else {
                    Toast.makeText(
                        this@CartActivity,
                        body?.message ?: response.errorMessage("Unable to remove item"),
                        Toast.LENGTH_SHORT
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(this@CartActivity, "Connection error: ${error.message}", Toast.LENGTH_LONG).show()
            }
        }
    }

    private fun clearCart() {
        val token = sharedPrefManager.getToken() ?: return

        lifecycleScope.launch {
            try {
                val response = ApiClient.apiService.clearCart("Bearer $token")
                val body = response.body()

                if (response.isSuccessful && body?.success == true) {
                    Toast.makeText(this@CartActivity, "Cart cleared", Toast.LENGTH_SHORT).show()
                    fetchCart()
                } else {
                    Toast.makeText(
                        this@CartActivity,
                        body?.message ?: response.errorMessage("Unable to clear cart"),
                        Toast.LENGTH_SHORT
                    ).show()
                }
            } catch (error: Exception) {
                Toast.makeText(this@CartActivity, "Connection error: ${error.message}", Toast.LENGTH_LONG).show()
            }
        }
    }
}