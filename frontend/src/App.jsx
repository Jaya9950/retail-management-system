import { useEffect, useState } from 'react'

const menuGroups = [
  {
    title: 'MENU UTAMA',
    items: [
      { label: 'Dashboard', icon: '▦' },
    ],
  },
  {
    title: 'MASTER DATA',
    items: [
      { label: 'Kategori', icon: '▤' },
      { label: 'Produk', icon: '◇' },
      { label: 'Supplier', icon: '♧' },
    ],
  },
  {
    title: 'TRANSAKSI',
    items: [
      { label: 'Pembelian', icon: '⇩' },
      { label: 'Penjualan', icon: '🛒' },
    ],
  },
  {
    title: 'MANAJEMEN STOK',
    items: [
      { label: 'Stok Masuk', icon: '↗' },
      { label: 'Stok Keluar', icon: '↙' },
    ],
  },
  {
    title: 'LAINNYA',
    items: [
      { label: 'Laporan', icon: '▧' },
      { label: 'Pengaturan', icon: '⚙' },
    ],
  },
]

function App() {
  const [categories, setCategories] = useState(null)
  const [products, setProducts] = useState(null)
  const [error, setError] = useState('')
  const [activeMenu, setActiveMenu] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')

  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [categoryName, setCategoryName] = useState('')
  const [categoryDescription, setCategoryDescription] = useState('')
  const [savingCategory, setSavingCategory] = useState(false)
  const [categoryMessage, setCategoryMessage] = useState('')
  const [categoryError, setCategoryError] = useState('')

  const [showCategoryList, setShowCategoryList] = useState(false)
  const [categorySearch, setCategorySearch] = useState('')
  const [editingCategoryId, setEditingCategoryId] = useState(null)
  const [deletingCategoryId, setDeletingCategoryId] = useState(null)


  const [showProductForm, setShowProductForm] = useState(false)
  const [editingProductId, setEditingProductId] = useState(null)
  const [deletingProductId, setDeletingProductId] = useState(null)
  const [savingProduct, setSavingProduct] = useState(false)
  const [productSearch, setProductSearch] = useState('')
  const [productMessage, setProductMessage] = useState('')
  const [productError, setProductError] = useState('')
  const [productPage, setProductPage] = useState(1)
  const [productPerPage, setProductPerPage] = useState(10)
  const [productTotal, setProductTotal] = useState(0)
  const [productLoading, setProductLoading] = useState(false)

  const [productForm, setProductForm] = useState({
    category_id: '',
    code: '',
    name: '',
    unit: 'pcs',
    purchase_price: '0',
    selling_price: '0',
    stock: '0',
    minimum_stock: '0',
    description: '',
    is_active: true,
  })

  // State halaman Supplier
  const [suppliers, setSuppliers] = useState(null)
  const [supplierSearch, setSupplierSearch] = useState('')
  const [supplierPage, setSupplierPage] = useState(1)
  const [supplierPerPage, setSupplierPerPage] = useState(10)
  const [supplierTotal, setSupplierTotal] = useState(0)
  const [supplierLoading, setSupplierLoading] = useState(false)
  const [supplierMessage, setSupplierMessage] = useState('')
  const [supplierError, setSupplierError] = useState('')
  const [showSupplierForm, setShowSupplierForm] = useState(false)
  const [editingSupplierId, setEditingSupplierId] = useState(null)
  const [savingSupplier, setSavingSupplier] = useState(false)
  const [deletingSupplierId, setDeletingSupplierId] = useState(null)

  const [supplierForm, setSupplierForm] = useState({
    code: '',
    name: '',
    phone: '',
    email: '',
    address: '',
    contact_person: '',
    notes: '',
    is_active: true,
  })

  useEffect(() => {
  async function loadCategories() {
    try {
      const response = await fetch('/api/categories', {
        headers: {
          Accept: 'application/json',
        },
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal mengambil data kategori.')
      }

      setCategories(result.data ?? [])
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat mengambil kategori.')
    }
  }

  loadCategories()
}, [])

  useEffect(() => {
    if (activeMenu !== 'Supplier') return

    refreshSuppliers(supplierPage)
  }, [activeMenu, supplierPage, supplierPerPage, supplierSearch])

  useEffect(() => {
  if (activeMenu !== 'Produk') return

    refreshProducts(productPage)
  }, [activeMenu, productPage, productPerPage, productSearch])

  const totalCategories = categories?.length ?? 0
  const totalProducts = products?.length ?? 0

  const lowStockProducts =
    products?.filter(
      (product) =>
        Number(product.stock) <= Number(product.minimum_stock)
    ) ?? []

  const filteredProducts =
    products?.filter((product) =>
      `${product.name} ${product.code}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ) ?? []

    function selectMenu(label) {
      setActiveMenu(label)
      setSidebarOpen(false)

      if (label === 'Kategori') {
        setShowCategoryList(true)
        setCategoryMessage('')
        setCategoryError('')
      }

      if (label === 'Supplier') {
        setSupplierMessage('')
        setSupplierError('')
        setSupplierPage(1)
      }
    }

    function openFeature(label) {
      setActiveMenu(label)
      setSidebarOpen(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })

      if (label === 'Kategori') {
        setShowCategoryList(true)
        setCategoryMessage('')
        setCategoryError('')
      }
    }

  async function refreshProducts() {
    const response = await fetch('/api/products', {
      headers: { Accept: 'application/json' },
    })

    if (!response.ok) {
      throw new Error('Gagal memperbarui daftar produk.')
    }

    const result = await response.json()
    setProducts(result.data)
  }


  async function refreshSuppliers(page = supplierPage) {
    setSupplierLoading(true)
    setSupplierError('')

    try {
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(supplierPerPage),
        search: supplierSearch.trim(),
      })

      const response = await fetch(`/api/suppliers?${params}`, {
        headers: { Accept: 'application/json' },
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal mengambil data supplier.')
      }

      setSuppliers(result.data ?? [])
      setSupplierTotal(result.total ?? 0)
      setSupplierPage(result.current_page ?? page)
    } catch (err) {
      setSupplierError(err.message || 'Gagal memuat data supplier.')
    } finally {
      setSupplierLoading(false)
    }
  }

  function resetSupplierForm() {
    setSupplierForm({
      code: '',
      name: '',
      phone: '',
      email: '',
      address: '',
      contact_person: '',
      notes: '',
      is_active: true,
    })

    setEditingSupplierId(null)
    setSupplierError('')
  }

  function openAddSupplier() {
    resetSupplierForm()
    setSupplierMessage('')
    setShowSupplierForm(true)
  }

  function openEditSupplier(supplier) {
    setSupplierForm({
      code: supplier.code ?? '',
      name: supplier.name ?? '',
      phone: supplier.phone ?? '',
      email: supplier.email ?? '',
      address: supplier.address ?? '',
      contact_person: supplier.contact_person ?? '',
      notes: supplier.notes ?? '',
      is_active: Boolean(supplier.is_active),
    })

    setEditingSupplierId(supplier.id)
    setSupplierError('')
    setSupplierMessage('')
    setShowSupplierForm(true)
  }

  async function handleSaveSupplier(e) {
    e.preventDefault()

    setSavingSupplier(true)
    setSupplierError('')
    setSupplierMessage('')

    try {
      const url = editingSupplierId
        ? `/api/suppliers/${editingSupplierId}`
        : '/api/suppliers'

      const method = editingSupplierId ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(supplierForm),
      })

      const result = await response.json()

      if (!response.ok) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat().join('\n')
          : result.message

        throw new Error(
          validationMessage || 'Gagal menyimpan data supplier.'
        )
      }

      setShowSupplierForm(false)
      resetSupplierForm()
      setSupplierMessage(
        editingSupplierId
          ? 'Supplier berhasil diperbarui.'
          : 'Supplier berhasil ditambahkan.'
      )

      await refreshSuppliers(1)
    } catch (err) {
      setSupplierError(err.message || 'Terjadi kesalahan saat menyimpan supplier.')
    } finally {
      setSavingSupplier(false)
    }
  }

async function handleDeleteSupplier(supplier) {
  const confirmed = window.confirm(
    `Yakin ingin menghapus supplier "${supplier.name}"?`
  )

  if (!confirmed) return

  setDeletingSupplierId(supplier.id)
  setSupplierError('')
  setSupplierMessage('')

  try {
    const response = await fetch(`/api/suppliers/${supplier.id}`, {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
      },
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(
        result.message || 'Gagal menghapus data supplier.'
      )
    }

    setSupplierMessage(result.message || 'Supplier berhasil dihapus.')

    const nextPage =
      suppliers?.length === 1 && supplierPage > 1
        ? supplierPage - 1
        : supplierPage

    await refreshSuppliers(nextPage)
  } catch (err) {
    setSupplierError(err.message || 'Terjadi kesalahan saat menghapus supplier.')
  } finally {
    setDeletingSupplierId(null)
  }
}

  function resetProductForm() {
    setProductForm({
      category_id: '',
      code: '',
      name: '',
      unit: 'pcs',
      purchase_price: '0',
      selling_price: '0',
      stock: '0',
      minimum_stock: '0',
      description: '',
      is_active: true,
    })

    setEditingProductId(null)
    setProductError('')
    setProductMessage('')
  }

  function openAddProduct() {
    resetProductForm()
    setShowProductForm(true)
  }

  function openEditProduct(product) {
    setProductForm({
      category_id: String(product.category_id ?? ''),
      code: product.code ?? '',
      name: product.name ?? '',
      unit: product.unit ?? 'pcs',
      purchase_price: String(product.purchase_price ?? 0),
      selling_price: String(product.selling_price ?? 0),
      stock: String(product.stock ?? 0),
      minimum_stock: String(product.minimum_stock ?? 0),
      description: product.description ?? '',
      is_active: Boolean(product.is_active),
    })

    setEditingProductId(product.id)
    setProductError('')
    setProductMessage('')
    setShowProductForm(true)
  }

  async function handleSaveProduct(event) {
    event.preventDefault()

    setSavingProduct(true)
    setProductError('')
    setProductMessage('')

    try {
      const isEditing = editingProductId !== null

      const url = isEditing
        ? `/api/products/${editingProductId}`
        : '/api/products'

      const payload = {
        ...productForm,
        category_id: Number(productForm.category_id),
        purchase_price: Number(productForm.purchase_price),
        selling_price: Number(productForm.selling_price),
        stock: Number(productForm.stock),
        minimum_stock: Number(productForm.minimum_stock),
        is_active: Boolean(productForm.is_active),
      }

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (!response.ok) {
        if (result.errors) {
          throw new Error(
            Object.values(result.errors).flat().join(' ')
          )
        }

        throw new Error(result.message || 'Gagal menyimpan produk.')
      }

      const targetPage = isEditing ? productPage : 1

      setProductPage(targetPage)
      await refreshProducts(targetPage)

      setProductMessage(
        isEditing
          ? 'Produk berhasil diperbarui.'
          : 'Produk berhasil ditambahkan.'
      )

      setShowProductForm(false)
      resetProductForm()
    } catch (err) {
      setProductError(err.message || 'Terjadi kesalahan.')
    } finally {
      setSavingProduct(false)
    }
  }

  async function handleDeleteProduct(product) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus produk "${product.name}"?`
    )

    if (!confirmed) return

    setDeletingProductId(product.id)
    setProductError('')
    setProductMessage('')

    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menghapus produk.')
      }

      const remainingTotal = Math.max(0, productTotal - 1)
      const lastAvailablePage = Math.max(
        1,
        Math.ceil(remainingTotal / productPerPage)
      )

      const targetPage = Math.min(productPage, lastAvailablePage)

      setProductPage(targetPage)
      await refreshProducts(targetPage)

      setProductMessage('Produk berhasil dihapus.')
    } catch (err) {
      setProductError(err.message || 'Terjadi kesalahan.')
    } finally {
      setDeletingProductId(null)
    }
  }

  async function handleSaveCategory(event) {
    event.preventDefault()

    const name = categoryName.trim()
    const description = categoryDescription.trim()

    if (!name) {
      setCategoryError('Nama kategori wajib diisi.')
      return
    }

    setSavingCategory(true)
    setCategoryError('')
    setCategoryMessage('')

    try {
      const isEditing = editingCategoryId !== null
      const url = isEditing
        ? `/api/categories/${editingCategoryId}`
        : '/api/categories'

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          description: description || null,
          is_active: true,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        if (result.errors) {
          throw new Error(Object.values(result.errors).flat().join(' '))
        }
        throw new Error(result.message || 'Gagal menyimpan kategori.')
      }

      const refreshResponse = await fetch('/api/categories')

      if (!refreshResponse.ok) {
        throw new Error('Data tersimpan, tetapi daftar gagal diperbarui.')
      }

      const refreshedData = await refreshResponse.json()
      setCategories(refreshedData.data)

      setCategoryName('')
      setCategoryDescription('')
      setEditingCategoryId(null)
      setCategoryMessage(
        isEditing
          ? 'Kategori berhasil diperbarui!'
          : 'Kategori berhasil ditambahkan!'
      )
    } catch (err) {
      setCategoryError(err.message || 'Terjadi kesalahan.')
    } finally {
      setSavingCategory(false)
    }
  }


  async function refreshProducts(page = productPage) {
    setProductLoading(true)
    setProductError('')

    try {
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(productPerPage),
        search: productSearch.trim(),
      })

      const response = await fetch(`/api/products?${params}`, {
        headers: {
          Accept: 'application/json',
        },
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal mengambil data produk.')
      }

      setProducts(result.data ?? [])
      setProductTotal(result.total ?? 0)
      setProductPage(result.current_page ?? page)
    } catch (err) {
      setProductError(err.message || 'Gagal memuat data produk.')
    } finally {
      setProductLoading(false)
    }
  }

  function startEditCategory(category) {
    setEditingCategoryId(category.id)
    setCategoryName(category.name)
    setCategoryDescription(category.description || '')
    setCategoryError('')
    setCategoryMessage('')
    setShowCategoryList(false)
    setShowCategoryForm(true)
  }

  async function handleDeleteCategory(category) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus kategori "${category.name}"?`
    )

    if (!confirmed) return

    setDeletingCategoryId(category.id)
    setCategoryError('')
    setCategoryMessage('')

    try {
      const response = await fetch(`/api/categories/${category.id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menghapus kategori.')
      }

      const refreshResponse = await fetch('/api/categories')

      if (!refreshResponse.ok) {
        throw new Error('Kategori terhapus, tetapi daftar gagal diperbarui.')
      }

      const refreshedData = await refreshResponse.json()
      setCategories(refreshedData.data)
      setCategoryMessage('Kategori berhasil dihapus.')
    } catch (err) {
      setCategoryError(err.message || 'Terjadi kesalahan.')
    } finally {
      setDeletingCategoryId(null)
    }
  }

  const isLoading = categories === null || products === null

  return (
    <div className="min-h-screen bg-[#081426] text-slate-100">
      {sidebarOpen && (
        <button
          aria-label="Tutup menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-700/60 bg-[#0b172b] transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-slate-700/60 px-6">
          <button
            onClick={() => selectMenu('Dashboard')}
            className="flex items-center gap-3 text-xl font-bold tracking-tight"
          >
            <span className="text-3xl text-indigo-400">▣</span>
            Retail<span className="-ml-3 text-indigo-400">System</span>
          </button>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-xl text-slate-400 lg:hidden"
            aria-label="Tutup sidebar"
          >
            ×
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {menuGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.18em] text-slate-500">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => selectMenu(item.label)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                      activeMenu === item.label
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-950/40'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span className="w-6 text-center text-lg">
                      {item.icon}
                    </span>
                    {item.label}
                    {item.label === 'Kategori' && categories !== null && (
                      <span className="ml-auto rounded-md bg-slate-700/70 px-2 py-0.5 text-xs">
                        {totalCategories}
                      </span>
                    )}
                    {item.label === 'Produk' && products !== null && (
                      <span className="ml-auto rounded-md bg-slate-700/70 px-2 py-0.5 text-xs">
                        {totalProducts}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-700/60 p-4">
          <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="text-xs font-medium text-slate-300">
                Laravel API
              </span>
            </div>
            <p className="mt-1 pl-4 text-[11px] text-slate-500">
              {error ? 'Koneksi bermasalah' : 'Memeriksa koneksi...'}
            </p>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="min-h-screen lg:ml-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center gap-3 border-b border-slate-700/60 bg-[#0b172b]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg border border-slate-700 px-3 py-2 text-lg text-slate-300 lg:hidden"
            aria-label="Buka menu"
          >
            ☰
          </button>

          <div className="relative max-w-xl flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-500">
              ⌕
            </span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama atau kode produk..."
              className="w-full rounded-xl border border-slate-700/70 bg-slate-800/70 py-2.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500"
            />
          </div>

          <div className="ml-auto hidden items-center gap-3 sm:flex">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-slate-800 text-lg">
              ♙
            </div>
            <div>
              <p className="text-sm font-semibold">Administrator</p>
              <p className="text-xs text-slate-500">Retail Management</p>
            </div>
          </div>
        </header>

        <main className="space-y-7 p-4 sm:p-6 lg:p-8">
          {/* Page heading */}
          <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400">
                RETAIL MANAGEMENT SYSTEM
              </p>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {activeMenu === 'Dashboard'
                  ? 'Dashboard'
                  : activeMenu}
              </h1>
              <p className="mt-2 text-sm text-slate-400">
                Pantau dan kelola operasional toko Anda dalam satu tempat.
              </p>
            </div>

            <div className="rounded-xl border border-slate-700/70 bg-slate-800/50 px-4 py-3">
              <p className="text-xs text-slate-500">Status sistem</p>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    error
                      ? 'bg-red-400'
                      : isLoading
                        ? 'animate-pulse bg-amber-400'
                        : 'bg-emerald-400'
                  }`}
                />
                <span className="text-sm font-medium">
                  {error
                    ? 'Koneksi bermasalah'
                    : isLoading
                      ? 'Menghubungkan...'
                      : 'API terhubung'}
                </span>
              </div>
            </div>
          </section>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
              <p className="mt-1 text-xs text-red-200/70">
                Pastikan server Laravel dan Vite masih berjalan.
              </p>
            </div>
          )}

          {/* Halaman Supplier */}
          {activeMenu === 'Supplier' && (
            <section className="space-y-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-white">Data Supplier</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Kelola data pemasok barang untuk kebutuhan operasional toko.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openAddSupplier}
                  className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
                >
                  + Tambah Supplier
                </button>
              </div>

              {supplierMessage && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                  {supplierMessage}
                </div>
              )}

              {supplierError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {supplierError}
                </div>
              )}

              <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4 sm:p-5">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-white">Daftar Supplier</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {supplierTotal} supplier terdaftar
                    </p>
                  </div>

                  <input
                    type="search"
                    value={supplierSearch}
                    onChange={(event) => {
                      setSupplierSearch(event.target.value)
                      setSupplierPage(1)
                    }}
                    placeholder="Cari kode, nama, atau kontak..."
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 sm:max-w-xs"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[950px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-700 text-xs uppercase text-slate-400">
                        <th className="px-3 py-3">Kode</th>
                        <th className="px-3 py-3">Nama Supplier</th>
                        <th className="px-3 py-3">Telepon</th>
                        <th className="px-3 py-3">Email</th>
                        <th className="px-3 py-3">Kontak Person</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Aksi</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-800">
                      {supplierLoading && (
                        <tr>
                          <td colSpan={7} className="px-3 py-8 text-center text-slate-400">
                            Memuat data supplier...
                          </td>
                        </tr>
                      )}

                      {!supplierLoading &&
                        (suppliers ?? []).map((supplier) => (
                          <tr key={supplier.id} className="transition hover:bg-white/[0.03]">
                            <td className="whitespace-nowrap px-3 py-4 font-medium text-blue-300">
                              {supplier.code}
                            </td>

                            <td className="px-3 py-4 font-medium text-white">
                              {supplier.name}
                              <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                                {supplier.address || '-'}
                              </p>
                            </td>

                            <td className="whitespace-nowrap px-3 py-4 text-slate-300">
                              {supplier.phone || '-'}
                            </td>

                            <td className="px-3 py-4 text-slate-300">
                              {supplier.email || '-'}
                            </td>

                            <td className="px-3 py-4 text-slate-300">
                              {supplier.contact_person || '-'}
                            </td>

                            <td className="px-3 py-4">
                              <span
                                className={
                                  supplier.is_active
                                    ? 'rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300'
                                    : 'rounded-full bg-slate-500/10 px-2.5 py-1 text-xs text-slate-400'
                                }
                              >
                                {supplier.is_active ? 'Aktif' : 'Nonaktif'}
                              </span>
                            </td>

                            <td className="px-3 py-4">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditSupplier(supplier)}
                                  className="rounded-lg border border-blue-500/30 px-3 py-1.5 text-xs font-medium text-blue-300 transition hover:bg-blue-500/10"
                                >
                                  Edit
                                </button>

                                <button
                                  type="button"
                                  disabled={deletingSupplierId === supplier.id}
                                  onClick={() => handleDeleteSupplier(supplier)}
                                  className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                                >
                                  {deletingSupplierId === supplier.id
                                    ? 'Menghapus...'
                                    : 'Hapus'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}

                      {!supplierLoading && (suppliers ?? []).length === 0 && !supplierError && (
                        <tr>
                          <td colSpan={7} className="px-3 py-10 text-center text-slate-400">
                            Data supplier belum tersedia.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <span>Tampilkan</span>
                    <select
                      value={supplierPerPage}
                      onChange={(event) => {
                        setSupplierPerPage(Number(event.target.value))
                        setSupplierPage(1)
                      }}
                      className="rounded-lg border border-slate-700 bg-[#081426] px-2 py-1.5 text-white"
                    >
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                    </select>
                    <span>data per halaman</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={supplierPage <= 1 || supplierLoading}
                      onClick={() => setSupplierPage((page) => page - 1)}
                      className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-white disabled:opacity-40"
                    >
                      Sebelumnya
                    </button>

                    <span className="text-sm text-slate-400">
                      Halaman {supplierPage} dari {Math.max(1, Math.ceil(supplierTotal / supplierPerPage))}
                    </span>

                    <button
                      type="button"
                      disabled={
                        supplierPage >= Math.ceil(supplierTotal / supplierPerPage) ||
                        supplierLoading
                      }
                      onClick={() => setSupplierPage((page) => page + 1)}
                      className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-white disabled:opacity-40"
                    >
                      Berikutnya
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Halaman Produk */}
          {activeMenu === 'Produk' && (
            <section className="space-y-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-white">Daftar Produk</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Kelola data barang, kategori, harga, dan stok.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openAddProduct}
                  className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
                >
                  + Tambah Produk
                </button>
              </div>

              {productMessage && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                  {productMessage}
                </div>
              )}

              {productError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {productError}
                </div>
              )}

              <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4 sm:p-5">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-white">Data Produk</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {productTotal} total produk
                    </p>
                  </div>

                  <input
                    type="search"
                    value={productSearch}
                    onChange={(event) => {
                      setProductSearch(event.target.value)
                      setProductPage(1)
                    }}
                    placeholder="Cari kode atau nama produk..."
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 sm:max-w-xs"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[950px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-700 text-xs uppercase text-slate-400">
                        <th className="px-3 py-3">Kode</th>
                        <th className="px-3 py-3">Nama Produk</th>
                        <th className="px-3 py-3">Kategori</th>
                        <th className="px-3 py-3">Harga Beli</th>
                        <th className="px-3 py-3">Harga Jual</th>
                        <th className="px-3 py-3">Stok</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Aksi</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-800">
                      {(products ?? []).map((product) => (
                          <tr
                            key={product.id}
                            className="transition hover:bg-white/[0.03]"
                          >
                            <td className="whitespace-nowrap px-3 py-4 font-medium text-blue-300">
                              {product.code}
                            </td>

                            <td className="px-3 py-4 font-medium text-white">
                              {product.name}
                              <p className="mt-1 text-xs text-slate-500">
                                Satuan: {product.unit}
                              </p>
                            </td>

                            <td className="px-3 py-4 text-slate-300">
                              {product.category?.name || '-'}
                            </td>

                            <td className="whitespace-nowrap px-3 py-4 text-slate-300">
                              {Number(product.purchase_price || 0).toLocaleString(
                                'id-ID',
                                { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }
                              )}
                            </td>

                            <td className="whitespace-nowrap px-3 py-4 text-slate-300">
                              {Number(product.selling_price || 0).toLocaleString(
                                'id-ID',
                                { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }
                              )}
                            </td>

                            <td className="whitespace-nowrap px-3 py-4">
                              <span
                                className={
                                  Number(product.stock) <= Number(product.minimum_stock)
                                    ? 'font-semibold text-orange-300'
                                    : 'text-slate-300'
                                }
                              >
                                {product.stock} {product.unit}
                              </span>
                              <p className="mt-1 text-xs text-slate-500">
                                Minimum: {product.minimum_stock}
                              </p>
                            </td>

                            <td className="px-3 py-4">
                              <span
                                className={
                                  product.is_active
                                    ? 'rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300'
                                    : 'rounded-full bg-slate-500/10 px-2.5 py-1 text-xs text-slate-400'
                                }
                              >
                                {product.is_active ? 'Aktif' : 'Nonaktif'}
                              </span>
                            </td>

                            <td className="px-3 py-4">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditProduct(product)}
                                  className="rounded-lg border border-blue-500/30 px-3 py-1.5 text-xs font-medium text-blue-300 transition hover:bg-blue-500/10"
                                >
                                  Edit
                                </button>

                                <button
                                  type="button"
                                  disabled={deletingProductId === product.id}
                                  onClick={() => handleDeleteProduct(product)}
                                  className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                                >
                                  {deletingProductId === product.id
                                    ? 'Menghapus...'
                                    : 'Hapus'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}

                      {!productLoading && (products ?? []).length === 0 && (
                        <tr>
                          <td
                            colSpan={8}
                            className="px-3 py-10 text-center text-slate-400"
                          >
                            {productSearch.trim()
                              ? 'Produk tidak ditemukan. Coba kata pencarian lain.'
                              : 'Belum ada data produk.'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="mt-5 flex flex-col gap-4 border-t border-slate-700 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400">
                    <span>Tampilkan</span>

                    <select
                      value={productPerPage}
                      onChange={(event) => {
                        setProductPerPage(Number(event.target.value))
                        setProductPage(1)
                      }}
                      className="rounded-lg border border-slate-700 bg-[#081426] px-3 py-2 text-white outline-none focus:border-blue-500"
                    >
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                    </select>

                    <span>
                      dari {productTotal} produk
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={productPage <= 1 || productLoading}
                      onClick={() => setProductPage((page) => page - 1)}
                      className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Sebelumnya
                    </button>

                    <span className="whitespace-nowrap text-sm text-slate-400">
                      Halaman {productPage} dari{' '}
                      {Math.max(1, Math.ceil(productTotal / productPerPage))}
                    </span>

                    <button
                      type="button"
                      disabled={
                        productPage >= Math.ceil(productTotal / productPerPage) ||
                        productLoading ||
                        productTotal === 0
                      }
                      onClick={() => setProductPage((page) => page + 1)}
                      className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Berikutnya
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeMenu !== 'Produk' && activeMenu !== 'Supplier' && (
            <>

          {/* Statistics */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total Kategori"
              value={isLoading ? '—' : totalCategories}
              icon="▤"
              color="blue"
              note="Data kategori tersimpan"
            />
            <StatCard
              title="Total Produk"
              value={isLoading ? '—' : totalProducts}
              icon="◇"
              color="green"
              note="Data produk tersimpan"
            />
            <StatCard
              title="Stok Menipis"
              value={isLoading ? '—' : lowStockProducts.length}
              icon="⚠"
              color="orange"
              note="Berdasarkan batas stok minimum"
            />
          </section>

          {/* Quick actions */}
          <section>
            <SectionHeading
              title="Aksi Cepat"
              subtitle="Akses fitur yang sering digunakan"
            />
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <QuickAction
                icon="+"
                title="Tambah Produk"
                description="Daftarkan barang baru"
                color="blue"
                onClick={() => openFeature('Produk')}
              />
              <QuickAction
                icon="▤"
                title="Tambah Kategori"
                description="Kelompokkan produk"
                color="purple"
                onClick={() => openFeature('Kategori')}
              />
              <QuickAction
                icon="↗"
                title="Stok Masuk"
                description="Catat barang masuk"
                color="green"
                onClick={() => openFeature('Stok Masuk')}
              />
              <QuickAction
                icon="🛒"
                title="Transaksi Kasir"
                description="Buka penjualan"
                color="orange"
                onClick={() => openFeature('Penjualan')}
              />
            </div>
          </section>

          {/* Inventory and low stock */}
          <section className="grid gap-5 xl:grid-cols-5">
            <div className="rounded-2xl border border-slate-700/70 bg-[#0d1b30] p-5 xl:col-span-3">
              <SectionHeading
                title="Ringkasan Inventaris"
                subtitle="Gambaran data produk yang tersedia"
              />

              {isLoading ? (
                <EmptyState
                  icon="◇"
                  title="Memuat data inventaris..."
                  description="Mengambil data dari server."
                />
              ) : totalProducts === 0 ? (
                <EmptyState
                  icon="◇"
                  title="Belum ada data produk"
                  description="Tambahkan produk pertama untuk mulai mengelola inventaris."
                />
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[420px] text-left text-sm">
                    <thead className="border-b border-slate-700 text-xs text-slate-500">
                      <tr>
                        <th className="pb-3 font-medium">Produk</th>
                        <th className="pb-3 font-medium">Kode</th>
                        <th className="pb-3 text-right font-medium">Stok</th>
                        <th className="pb-3 text-right font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.slice(0, 5).map((product) => {
                        const low =
                          Number(product.stock) <=
                          Number(product.minimum_stock)

                        return (
                          <tr
                            key={product.id}
                            className="border-b border-slate-800 last:border-0"
                          >
                            <td className="py-4 pr-3 font-medium">
                              {product.name}
                            </td>
                            <td className="py-4 text-slate-400">
                              {product.code}
                            </td>
                            <td className="py-4 text-right">
                              {product.stock} {product.unit}
                            </td>
                            <td className="py-4 text-right">
                              <span
                                className={`rounded-full px-2 py-1 text-xs ${
                                  low
                                    ? 'bg-orange-400/10 text-orange-300'
                                    : 'bg-emerald-400/10 text-emerald-300'
                                }`}
                              >
                                {low ? 'Stok rendah' : 'Tersedia'}
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                      {filteredProducts.length === 0 && (
                        <tr>
                          <td
                            colSpan="4"
                            className="py-8 text-center text-slate-400"
                          >
                            Produk tidak ditemukan.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-700/70 bg-[#0d1b30] p-5 xl:col-span-2">
              <SectionHeading
                title="Perlu Perhatian"
                subtitle="Produk yang mencapai batas stok minimum"
              />

              {isLoading ? (
                <EmptyState
                  icon="⚠"
                  title="Memeriksa stok..."
                  description="Menunggu data dari API."
                />
              ) : lowStockProducts.length === 0 ? (
                <EmptyState
                  icon="✓"
                  title="Tidak ada stok menipis"
                  description={
                    totalProducts === 0
                      ? 'Informasi stok akan muncul setelah produk ditambahkan.'
                      : 'Tidak ada produk yang berada di bawah batas minimum.'
                  }
                />
              ) : (
                <div className="mt-5 space-y-3">
                  {lowStockProducts.slice(0, 5).map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-orange-400/10 bg-orange-400/5 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {product.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Minimum: {product.minimum_stock}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-orange-300">
                        {product.stock} {product.unit}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Latest data */}
          <section className="grid gap-5 xl:grid-cols-2">
            <DataPanel
              title="Produk Terbaru"
              icon="◇"
              loading={isLoading}
              empty={totalProducts === 0}
              emptyText="Produk yang ditambahkan akan tampil di sini."
            >
              {products
                ?.slice(-5)
                .reverse()
                .map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 border-b border-slate-800 py-3 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {product.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {product.code}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm text-slate-300">
                      {Number(product.selling_price || 0).toLocaleString(
                        'id-ID',
                        { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }
                      )}
                    </p>
                  </div>
                ))}
            </DataPanel>

            <DataPanel
              title="Kategori Terbaru"
              icon="▤"
              loading={isLoading}
              empty={totalCategories === 0}
              emptyText="Kategori yang dibuat akan tampil di sini."
            >
              {categories
                ?.slice(-5)
                .reverse()
                .map((category) => (
                  <div
                    key={category.id}
                    className="flex items-center justify-between gap-3 border-b border-slate-800 py-3 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium">{category.name}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {category.description || 'Tanpa deskripsi'}
                      </p>
                    </div>
                    <span className="rounded-full bg-indigo-400/10 px-2 py-1 text-xs text-indigo-300">
                      {category.products_count ?? 0} produk
                    </span>
                  </div>
                ))}
            </DataPanel>
          </section>

          <footer className="flex flex-col gap-2 border-t border-slate-700/60 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>Retail Management System · Versi 1.0</p>
            <p>
              Dibangun dengan React, Tailwind CSS, Laravel, dan MySQL
            </p>
          </footer>
                </>
          )}
        </main>
      </div>

      {/* Modal Form Produk */}
      {showProductForm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-slate-700 bg-[#101e32] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-700 p-5">
              <div>
                <h2 className="text-lg font-bold text-white">
                  {editingProductId !== null ? 'Edit Produk' : 'Tambah Produk'}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Lengkapi informasi produk di bawah ini.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowProductForm(false)
                  resetProductForm()
                }}
                className="rounded-lg px-3 py-2 text-xl text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-5 p-5">
              {productError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {productError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Kategori *
                  </label>
                  <select
                    required
                    value={productForm.category_id}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        category_id: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                  >
                    <option value="">Pilih kategori</option>
                    {categories?.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Kode Produk *
                  </label>
                  <input
                    required
                    maxLength={50}
                    value={productForm.code}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        code: event.target.value,
                      })
                    }
                    placeholder="Contoh: BRG001"
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm text-slate-300">
                    Nama Produk *
                  </label>
                  <input
                    required
                    maxLength={150}
                    value={productForm.name}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        name: event.target.value,
                      })
                    }
                    placeholder="Masukkan nama produk"
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Satuan *
                  </label>
                  <input
                    required
                    maxLength={30}
                    value={productForm.unit}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        unit: event.target.value,
                      })
                    }
                    placeholder="pcs, box, kg"
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Status Produk
                  </label>
                  <select
                    value={String(productForm.is_active)}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        is_active: event.target.value === 'true',
                      })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                  >
                    <option value="true">Aktif</option>
                    <option value="false">Nonaktif</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Harga Beli (Rp) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={productForm.purchase_price}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        purchase_price: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Harga Jual (Rp) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={productForm.selling_price}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        selling_price: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Stok Awal *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={productForm.stock}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        stock: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Minimum Stok *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={productForm.minimum_stock}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        minimum_stock: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm text-slate-300">
                    Deskripsi
                  </label>
                  <textarea
                    rows={3}
                    value={productForm.description}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        description: event.target.value,
                      })
                    }
                    placeholder="Deskripsi produk (opsional)"
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-700 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowProductForm(false)
                    resetProductForm()
                  }}
                  className="rounded-xl border border-slate-600 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={savingProduct}
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingProduct
                    ? 'Menyimpan...'
                    : editingProductId !== null
                      ? 'Simpan Perubahan'
                      : 'Simpan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Daftar Kategori */}
      {showCategoryList && (
        <div className="fixed inset-0 z-[55] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#0d1b30] shadow-2xl">
            <div className="flex flex-col gap-4 border-b border-slate-700 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold">Data Kategori</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Kelola kategori yang tersimpan di database.
                </p>
              </div>

              <button
                onClick={() => {
                  setEditingCategoryId(null)
                  setCategoryName('')
                  setCategoryDescription('')
                  setCategoryError('')
                  setCategoryMessage('')
                  setShowCategoryForm(true)
                }}
                className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold hover:bg-indigo-500"
              >
                + Tambah Kategori
              </button>
            </div>

            <div className="space-y-4 p-5">
              <input
                value={categorySearch}
                onChange={(event) => setCategorySearch(event.target.value)}
                placeholder="Cari nama kategori..."
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-3 text-sm outline-none placeholder:text-slate-500 focus:border-indigo-500"
              />

              {categoryMessage && (
                <p role="status" className="text-sm text-emerald-300">
                  {categoryMessage}
                </p>
              )}

              {categoryError && (
                <p role="alert" className="text-sm text-red-300">
                  {categoryError}
                </p>
              )}

              <div className="overflow-x-auto rounded-xl border border-slate-700">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="bg-slate-800/80 text-slate-300">
                    <tr>
                      <th className="px-4 py-3">No.</th>
                      <th className="px-4 py-3">Nama Kategori</th>
                      <th className="px-4 py-3">Deskripsi</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(categories || [])
                      .filter((category) =>
                        category.name
                          .toLowerCase()
                          .includes(categorySearch.trim().toLowerCase())
                      )
                      .map((category, index) => (
                        <tr
                          key={category.id}
                          className="border-t border-slate-700/70"
                        >
                          <td className="px-4 py-3 text-slate-400">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 font-medium">
                            {category.name}
                          </td>
                          <td className="max-w-xs px-4 py-3 text-slate-400">
                            {category.description || '—'}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2 py-1 text-xs ${
                                category.is_active
                                  ? 'bg-emerald-500/10 text-emerald-300'
                                  : 'bg-slate-700 text-slate-300'
                              }`}
                            >
                              {category.is_active ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-2">
                              <button
                                onClick={() => startEditCategory(category)}
                                className="rounded-lg bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-300 hover:bg-blue-500/20"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(category)}
                                disabled={deletingCategoryId === category.id}
                                className="rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20 disabled:opacity-50"
                              >
                                {deletingCategoryId === category.id
                                  ? 'Menghapus...'
                                  : 'Hapus'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}

                    {(!categories ||
                      categories.filter((category) =>
                        category.name
                          .toLowerCase()
                          .includes(categorySearch.trim().toLowerCase())
                      ).length === 0) && (
                      <tr>
                        <td
                          colSpan="5"
                          className="px-4 py-10 text-center text-slate-400"
                        >
                          {categorySearch
                            ? 'Kategori tidak ditemukan.'
                            : 'Belum ada kategori. Klik Tambah Kategori untuk memulai.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setShowCategoryList(false)}
                  className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah Kategori */}
      {showCategoryForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-slate-700 bg-[#0d1b30] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-700 p-5">
              <div>
                <h2 className="text-xl font-bold">
                  {editingCategoryId !== null ? 'Edit Kategori' : 'Tambah Kategori'}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Masukkan informasi kategori produk.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowCategoryForm(false)
                  setEditingCategoryId(null)
                  setCategoryName('')
                  setCategoryDescription('')
                  setCategoryError('')
                  setCategoryMessage('')
                  setShowCategoryList(true)
                }}
                className="rounded-lg px-3 py-1 text-2xl text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Tutup form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-5 p-5">
              <div>
                <label
                  htmlFor="categoryName"
                  className="mb-2 block text-sm font-medium text-slate-200"
                >
                  Nama Kategori <span className="text-red-400">*</span>
                </label>

                <input
                  id="categoryName"
                  type="text"
                  value={categoryName}
                  onChange={(event) => setCategoryName(event.target.value)}
                  placeholder="Contoh: Elektronik"
                  maxLength={100}
                  required
                  disabled={savingCategory}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
                />
              </div>

              <div>
                <label
                  htmlFor="categoryDescription"
                  className="mb-2 block text-sm font-medium text-slate-200"
                >
                  Deskripsi
                </label>

                <textarea
                  id="categoryDescription"
                  value={categoryDescription}
                  onChange={(event) =>
                    setCategoryDescription(event.target.value)
                  }
                  placeholder="Deskripsi kategori (opsional)"
                  rows={3}
                  disabled={savingCategory}
                  className="w-full resize-y rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
                />
              </div>

              {categoryError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
                >
                  {categoryError}
                </div>
              )}

              {categoryMessage && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300"
                >
                  {categoryMessage}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowCategoryForm(false)
                    setEditingCategoryId(null)
                    setCategoryName('')
                    setCategoryDescription('')
                    setCategoryError('')
                    setCategoryMessage('')
                    setShowCategoryList(true)
                  }}
                  className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 hover:bg-slate-800"
                >
                  Tutup
                </button>

                <button
                  type="submit"
                  disabled={savingCategory}
                  className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingCategory
                  ? 'Menyimpan...'
                  : editingCategoryId !== null
                    ? 'Simpan Perubahan'
                    : 'Simpan Kategori'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* Modal Form Supplier */}
      {showSupplierForm && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#101e32] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-700 p-5">
              <div>
                <h2 className="text-lg font-bold text-white">
                  {editingSupplierId !== null
                    ? 'Edit Supplier'
                    : 'Tambah Supplier'}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Lengkapi informasi pemasok barang.
                </p>
              </div>

              <button
                type="button"
                disabled={savingSupplier}
                onClick={() => {
                  setShowSupplierForm(false)
                  resetSupplierForm()
                }}
                className="rounded-lg px-3 py-2 text-xl text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-50"
                aria-label="Tutup form supplier"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveSupplier} className="space-y-5 p-5">
              {supplierError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
                >
                  {supplierError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Kode Supplier *
                  </label>
                  <input
                    required
                    maxLength={30}
                    disabled={savingSupplier}
                    value={supplierForm.code}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        code: event.target.value,
                      })
                    }
                    placeholder="Contoh: SUP001"
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Nama Supplier *
                  </label>
                  <input
                    required
                    maxLength={150}
                    disabled={savingSupplier}
                    value={supplierForm.name}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        name: event.target.value,
                      })
                    }
                    placeholder="Nama perusahaan atau pemasok"
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Nomor Telepon
                  </label>
                  <input
                    type="tel"
                    maxLength={20}
                    disabled={savingSupplier}
                    value={supplierForm.phone}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        phone: event.target.value,
                      })
                    }
                    placeholder="Contoh: 081234567890"
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Email
                  </label>
                  <input
                    type="email"
                    maxLength={100}
                    disabled={savingSupplier}
                    value={supplierForm.email}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        email: event.target.value,
                      })
                    }
                    placeholder="supplier@email.com"
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Kontak Person
                  </label>
                  <input
                    maxLength={100}
                    disabled={savingSupplier}
                    value={supplierForm.contact_person}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        contact_person: event.target.value,
                      })
                    }
                    placeholder="Nama orang yang bisa dihubungi"
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Status Supplier
                  </label>
                  <select
                    disabled={savingSupplier}
                    value={String(supplierForm.is_active)}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        is_active: event.target.value === 'true',
                      })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
                  >
                    <option value="true">Aktif</option>
                    <option value="false">Nonaktif</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm text-slate-300">
                    Alamat
                  </label>
                  <textarea
                    rows={2}
                    disabled={savingSupplier}
                    value={supplierForm.address}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        address: event.target.value,
                      })
                    }
                    placeholder="Alamat lengkap supplier"
                    className="w-full resize-y rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm text-slate-300">
                    Catatan
                  </label>
                  <textarea
                    rows={3}
                    disabled={savingSupplier}
                    value={supplierForm.notes}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        notes: event.target.value,
                      })
                    }
                    placeholder="Catatan tambahan (opsional)"
                    className="w-full resize-y rounded-xl border border-slate-700 bg-[#081426] px-3 py-3 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-700 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={savingSupplier}
                  onClick={() => {
                    setShowSupplierForm(false)
                    resetSupplierForm()
                  }}
                  className="rounded-xl border border-slate-600 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={savingSupplier}
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingSupplier
                    ? 'Menyimpan...'
                    : editingSupplierId !== null
                      ? 'Simpan Perubahan'
                      : 'Simpan Supplier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

function StatCard({ title, value, icon, color, note }) {
  const colors = {
    blue: 'from-blue-600 to-indigo-600',
    green: 'from-emerald-600 to-teal-500',
    orange: 'from-orange-600 to-amber-500',
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${colors[color]} p-5 shadow-lg`}
    >
      <div className="absolute -right-5 -top-7 h-28 w-28 rounded-full border border-white/10" />
      <div className="absolute -right-1 -top-1 h-20 w-20 rounded-full border border-white/10" />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-white/80">{title}</p>
          <p className="mt-3 text-4xl font-bold tracking-tight">{value}</p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-2xl">
          {icon}
        </div>
      </div>
      <p className="relative mt-5 text-xs text-white/70">{note}</p>
    </div>
  )
}

function QuickAction({ icon, title, description, color, onClick }) {
  const colors = {
    blue: 'hover:border-blue-400/50 hover:bg-blue-500/10',
    purple: 'hover:border-purple-400/50 hover:bg-purple-500/10',
    green: 'hover:border-emerald-400/50 hover:bg-emerald-500/10',
    orange: 'hover:border-orange-400/50 hover:bg-orange-500/10',
  }

  return (
    <button
      onClick={onClick}
      className={`rounded-2xl border border-slate-700/70 bg-[#0d1b30] p-4 text-left transition duration-200 hover:-translate-y-0.5 ${colors[color]}`}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-700/50 text-xl">
        {icon}
      </span>
      <p className="mt-4 text-sm font-semibold">{title}</p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </button>
  )
}

function SectionHeading({ title, subtitle }) {
  return (
    <div>
      <h2 className="font-semibold tracking-tight">{title}</h2>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  )
}

function EmptyState({ icon, title, description }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center px-4 py-8 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-700 bg-slate-800/60 text-2xl text-slate-400">
        {icon}
      </span>
      <p className="mt-4 text-sm font-medium text-slate-300">{title}</p>
      <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">
        {description}
      </p>
    </div>
  )
}

function DataPanel({
  title,
  icon,
  loading,
  empty,
  emptyText,
  children,
}) {
  return (
    <div className="rounded-2xl border border-slate-700/70 bg-[#0d1b30] p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 text-xl text-indigo-300">
          {icon}
        </span>
        <h2 className="font-semibold">{title}</h2>
      </div>

      {loading ? (
        <EmptyState
          icon="◌"
          title="Memuat data..."
          description="Mengambil data dari Laravel API."
        />
      ) : empty ? (
        <EmptyState
          icon={icon}
          title="Belum ada data"
          description={emptyText}
        />
      ) : (
        <div className="mt-4">{children}</div>
      )}
    </div>
  )
}

export default App