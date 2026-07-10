// State management
let currentPage = 1;
let currentSearch = "";
let currentPerPage = 10;
let searchTimer;

// Helper untuk CSRF Token
const getCsrfToken = () =>
    document.querySelector('meta[name="csrf-token"]')?.content || '';

// Toggle Loading State
function toggleLoading(show) {
    const loadingState = document.getElementById('loadingState');
    const tableBody = document.getElementById('tableBody');
    
    if (show) {
        loadingState?.classList.remove('hidden');
        tableBody?.classList.add('hidden');
    } else {
        loadingState?.classList.add('hidden');
        tableBody?.classList.remove('hidden');
    }
}

// Show Empty State
function showEmptyState(show) {
    const emptyState = document.getElementById('emptyState');
    const tableBody = document.getElementById('tableBody');
    const paginationContainer = document.getElementById('paginationContainer');
    
    if (show) {
        emptyState?.classList.remove('hidden');
        tableBody?.classList.add('hidden');
        paginationContainer?.classList.add('hidden');
    } else {
        emptyState?.classList.add('hidden');
        tableBody?.classList.remove('hidden');
        paginationContainer?.classList.remove('hidden');
    }
}

// 1. Fungsi Load Data dengan Pagination
function loadData(page = 1, search = "", perPage = currentPerPage) {
    currentPage = page;
    currentSearch = search;
    currentPerPage = perPage;
    
    toggleLoading(true);
    
    fetch(`/kategori-obat/data?page=${page}&search=${encodeURIComponent(search)}&per_page=${perPage}`)
        .then((r) => {
            if (!r.ok) throw new Error('Network response was not ok');
            return r.json();
        })
        .then((res) => {
            toggleLoading(false);
            
            // Check if data is empty
            if (!res.data || res.data.length === 0) {
                showEmptyState(true);
                return;
            }
            
            showEmptyState(false);
            
            let html = "";
            const startIndex = (res.current_page - 1) * res.per_page + 1;
            
            res.data.forEach((item, index) => {
                const number = startIndex + index;
                const description = item.deskripsi || '<span class="text-slate-400 italic">Tidak ada deskripsi</span>';
                
                html += `<tr class="hover:bg-slate-50 transition-colors duration-200 group">
                    <td class="p-5 text-slate-500 font-medium">${number}</td>
                    <td class="p-5">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-sm">
                                ${item.nama_kategori.charAt(0).toUpperCase()}
                            </div>
                            <span class="font-semibold text-slate-700">${item.nama_kategori}</span>
                        </div>
                    </td>
                    <td class="p-5 text-slate-600">${description}</td>
                    <td class="p-5 text-center">
                        <div class="flex items-center justify-center gap-2">
                            <button 
                                onclick="editData(${item.id}, '${item.nama_kategori.replace(/'/g, "\\'")}', '${item.deskripsi ? item.deskripsi.replace(/'/g, "\\'") : ''}')" 
                                class="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-all duration-200 flex items-center gap-1"
                            >
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                                </svg>
                                Edit
                            </button>
                            <button 
                                onclick="deleteData(${item.id})" 
                                class="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-all duration-200 flex items-center gap-1"
                            >
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                                </svg>
                                Hapus
                            </button>
                        </div>
                    </td>
                </tr>`;
            });
            
            document.getElementById("tableBody").innerHTML = html;
            
            // Update pagination info
            updatePaginationInfo(res);
            
            // Render pagination buttons
            renderPagination(res);
        })
        .catch((error) => {
            console.error('Error loading data:', error);
            toggleLoading(false);
            showEmptyState(true);
            
            Swal.fire({
                icon: "error",
                title: "Gagal!",
                text: "Terjadi kesalahan saat memuat data.",
            });
        });
}

// Update Pagination Info
function updatePaginationInfo(res) {
    document.getElementById('showingFrom').textContent = res.from || 0;
    document.getElementById('showingTo').textContent = res.to || 0;
    document.getElementById('totalItems').textContent = res.total || 0;
}

// Render Pagination Buttons
function renderPagination(res) {
    const paginationContainer = document.getElementById('paginationLinks');
    let html = '';
    
    // Previous Button
    if (res.current_page > 1) {
        html += `<button 
            onclick="loadData(${res.current_page - 1}, '${currentSearch}', ${currentPerPage})" 
            class="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 flex items-center gap-1"
        >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
            </svg>
            Prev
        </button>`;
    } else {
        html += `<button disabled class="px-4 py-2 border border-slate-100 rounded-lg text-sm font-medium text-slate-300 cursor-not-allowed flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
            </svg>
            Prev
        </button>`;
    }
    
    // Page Numbers
    const totalPages = res.last_page;
    const currentPage = res.current_page;
    
    // Show first page
    if (currentPage > 3) {
        html += `<button onclick="loadData(1, '${currentSearch}', ${currentPerPage})" class="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-all duration-200">1</button>`;
        if (currentPage > 4) {
            html += `<span class="px-2 text-slate-400">...</span>`;
        }
    }
    
    // Show pages around current page
    for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
        if (i === currentPage) {
            html += `<button class="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold shadow-md shadow-blue-600/30">${i}</button>`;
        } else {
            html += `<button onclick="loadData(${i}, '${currentSearch}', ${currentPerPage})" class="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-all duration-200">${i}</button>`;
        }
    }
    
    // Show last page
    if (currentPage < totalPages - 2) {
        if (currentPage < totalPages - 3) {
            html += `<span class="px-2 text-slate-400">...</span>`;
        }
        html += `<button onclick="loadData(${totalPages}, '${currentSearch}', ${currentPerPage})" class="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-all duration-200">${totalPages}</button>`;
    }
    
    // Next Button
    if (currentPage < totalPages) {
        html += `<button 
            onclick="loadData(${currentPage + 1}, '${currentSearch}', ${currentPerPage})" 
            class="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 flex items-center gap-1"
        >
            Next
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
            </svg>
        </button>`;
    } else {
        html += `<button disabled class="px-4 py-2 border border-slate-100 rounded-lg text-sm font-medium text-slate-300 cursor-not-allowed flex items-center gap-1">
            Next
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
            </svg>
        </button>`;
    }
    
    paginationContainer.innerHTML = html;
}

// 2. Fungsi Edit (Membuka Modal)
function editData(id, nama, desc) {
    document.getElementById("id").value = id;
    document.getElementById("nama_kategori").value = nama;
    document.getElementById("deskripsi").value = desc || '';
    document.getElementById("modalTitle").textContent = "Edit Kategori";
    
    // Show modal with animation
    const modal = document.getElementById('modalForm');
    const modalContent = modal.querySelector('div');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modalContent.classList.remove('scale-95');
        modalContent.classList.add('scale-100');
    }, 10);
}

// Close Modal Function
function closeModal() {
    const modal = document.getElementById('modalForm');
    const modalContent = modal.querySelector('div');
    
    modal.classList.add('opacity-0');
    modalContent.classList.remove('scale-100');
    modalContent.classList.add('scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('formKategori').reset();
        document.getElementById('id').value = '';
    }, 300);
}

// 3. Fungsi Hapus (Dengan SweetAlert)
function deleteData(id) {
    Swal.fire({
        title: "Apakah Anda yakin?",
        text: "Data yang dihapus tidak dapat dikembalikan!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#e11d48",
        cancelButtonColor: "#64748b",
        confirmButtonText: "Ya, Hapus!",
        cancelButtonText: "Batal",
        reverseButtons: true,
        customClass: {
            popup: 'rounded-2xl',
            confirmButton: 'rounded-lg px-6 py-2.5 font-semibold',
            cancelButton: 'rounded-lg px-6 py-2.5 font-semibold'
        }
    }).then((result) => {
        if (result.isConfirmed) {
            fetch(`/kategori-obat/delete/${id}`, {
                method: "DELETE",
                headers: {
                    "X-Requested-With": "XMLHttpRequest",
                    "X-CSRF-TOKEN": getCsrfToken(),
                    "Accept": "application/json",
                },
            })
            .then((response) => {
                if (!response.ok) throw new Error('Delete failed');
                return response.json();
            })
            .then((data) => {
                Swal.fire({
                    icon: "success",
                    title: "Terhapus!",
                    text: "Data kategori berhasil dihapus.",
                    showConfirmButton: false,
                    timer: 1500,
                    customClass: {
                        popup: 'rounded-2xl'
                    }
                });
                loadData(currentPage, currentSearch, currentPerPage);
            })
            .catch((error) => {
                console.error('Error deleting data:', error);
                Swal.fire({
                    icon: "error",
                    title: "Gagal!",
                    text: "Terjadi kesalahan saat menghapus data.",
                    customClass: {
                        popup: 'rounded-2xl'
                    }
                });
            });
        }
    });
}

// 4. Fungsi Simpan (Submit Form)
document.getElementById("formKategori").addEventListener("submit", function (e) {
    e.preventDefault();
    
    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Menyimpan...';
    
    fetch("/kategori-obat/store", {
        method: "POST",
        headers: {
            "X-Requested-With": "XMLHttpRequest",
            "X-CSRF-TOKEN": getCsrfToken(),
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        body: JSON.stringify({
            id: document.getElementById("id").value,
            nama_kategori: document.getElementById("nama_kategori").value,
            deskripsi: document.getElementById("deskripsi").value,
        }),
    })
    .then((r) => {
        if (!r.ok) throw new Error('Save failed');
        return r.json();
    })
    .then((data) => {
        closeModal();
        
        Swal.fire({
            icon: "success",
            title: "Berhasil!",
            text: data.message || "Data kategori berhasil disimpan.",
            timer: 1500,
            showConfirmButton: false,
            customClass: {
                popup: 'rounded-2xl'
            }
        });
        
        loadData(currentPage, currentSearch, currentPerPage);
    })
    .catch((error) => {
        console.error('Error saving data:', error);
        Swal.fire({
            icon: "error",
            title: "Gagal!",
            text: "Gagal menyimpan data. Silakan coba lagi.",
            customClass: {
                popup: 'rounded-2xl'
            }
        });
    })
    .finally(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    });
});

// 5. Trigger Buka Modal
document.getElementById("btnTambah").addEventListener("click", () => {
    document.getElementById("formKategori").reset();
    document.getElementById("id").value = "";
    document.getElementById("modalTitle").textContent = "Tambah Kategori";
    
    // Show modal with animation
    const modal = document.getElementById('modalForm');
    const modalContent = modal.querySelector('div');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modalContent.classList.remove('scale-95');
        modalContent.classList.add('scale-100');
    }, 10);
});

// 6. Pencarian dengan Debounce
document.getElementById("searchKategori").addEventListener("input", function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        loadData(1, this.value, currentPerPage);
    }, 500);
});

// 7. Change Items Per Page
document.getElementById("perPageSelect").addEventListener("change", function () {
    loadData(1, currentSearch, parseInt(this.value));
});

// Initialize on DOM Ready
document.addEventListener("DOMContentLoaded", () => {
    loadData();
});
