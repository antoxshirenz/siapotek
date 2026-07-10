<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\KategoriObat;
use Illuminate\Http\Request;

class KategoriObatController extends Controller
{
    /**
     * Menampilkan halaman view SPA
     */
    public function index()
    {
        return view('kategori-obat.index');
    }

    /**
     * Mengambil data untuk tabel (AJAX) dengan pagination
     */
    public function data(Request $request)
    {
        $query = KategoriObat::query();

        // Pencarian
        if ($request->has('search') && !empty($request->search)) {
            $query->where('nama_kategori', 'LIKE', '%' . $request->search . '%');
        }

        // Pagination
        $perPage = $request->get('per_page', 10);
        $data = $query->orderBy('id', 'desc')->paginate($perPage);

        return response()->json($data);
    }

    /**
     * Menyimpan atau Update data
     */
    public function store(Request $request)
    {
        $request->validate([
            'nama_kategori' => 'required|string|max:255',
            'deskripsi' => 'nullable|string|max:1000'
        ]);

        try {
            if ($request->id) {
                // Update existing
                $kategori = KategoriObat::findOrFail($request->id);
                $kategori->update([
                    'nama_kategori' => $request->nama_kategori,
                    'deskripsi' => $request->deskripsi
                ]);
                $message = 'Data berhasil diperbarui';
            } else {
                // Create new
                KategoriObat::create([
                    'nama_kategori' => $request->nama_kategori,
                    'deskripsi' => $request->deskripsi
                ]);
                $message = 'Data berhasil ditambahkan';
            }

            return response()->json([
                'success' => true,
                'message' => $message
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat menyimpan data'
            ], 500);
        }
    }

    /**
     * Menghapus data
     */
    public function destroy($id)
    {
        try {
            $kategori = KategoriObat::findOrFail($id);
            $kategori->delete();

            return response()->json([
                'success' => true,
                'message' => 'Data berhasil dihapus'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat menghapus data'
            ], 500);
        }
    }
}
