import { useEffect, useState } from 'react'

async function apiFetch(url, options = {}) {
  const token = localStorage.getItem('auth_token')
  const isFormData = options.body instanceof FormData

  return fetch(url, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(!isFormData && options.body
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
}

const menuGroups = [
  {
    title: 'MENU UTAMA',
    items: [
      { label: 'Dashboard', icon: '📊' },
    ],
  },
  {
    title: 'MASTER DATA',
    items: [
      { label: 'Kategori', icon: '📁' },
      { label: 'Produk', icon: '📦' },
      { label: 'Supplier', icon: '🏢' },
    ],
  },
  {
    title: 'TRANSAKSI',
    items: [
      { label: 'Pembelian', icon: '🛒' },
      { label: 'Penjualan', icon: '💳' },
      { label: 'Riwayat Penjualan', icon: '📋' },
    ],
  },
  {
    title: 'MANAJEMEN STOK',
    items: [
      { label: 'Stok Masuk', icon: '📥' },
      { label: 'Stok Keluar', icon: '📤' },
    ],
  },
  {
    title: 'LAINNYA',
    items: [
      { label: 'Laporan', icon: '📈' },
      { label: 'Pengaturan', icon: '⚙️' },
    ],
  },
]

const roleMenuAccess = {
  Dashboard: ['admin', 'kasir', 'pengelola_stok'],

  Kategori: ['admin', 'pengelola_stok'],
  Produk: ['admin', 'pengelola_stok'],
  Supplier: ['admin', 'pengelola_stok'],

  Pembelian: ['admin', 'pengelola_stok'],
  Penjualan: ['admin', 'kasir'],
  'Riwayat Penjualan': ['admin', 'kasir'],

  'Stok Masuk': ['admin', 'pengelola_stok'],
  'Stok Keluar': ['admin', 'pengelola_stok'],

  Laporan: ['admin'],
  Pengaturan: ['admin', 'kasir', 'pengelola_stok'],
}

function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('app_theme') === 'light' ? 'light' : 'dark'
  })

    const [notificationSettings, setNotificationSettings] = useState(() => {
    const savedSettings = localStorage.getItem('notification_settings')

    return savedSettings
      ? JSON.parse(savedSettings)
      : {
          lowStock: true,
          sales: true,
          purchases: true,
        }
  })

  useEffect(() => {
    localStorage.setItem(
      'notification_settings',
      JSON.stringify(notificationSettings)
    )
  }, [notificationSettings])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('app_theme', theme)
  }, [theme])
  const [categories, setCategories] = useState(null)
  const [products, setProducts] = useState(null)

  // State ringkasan Dashboard
  const [dashboardCategoryTotal, setDashboardCategoryTotal] = useState(null)
  const [dashboardProductTotal, setDashboardProductTotal] = useState(null)
  const [dashboardLowStockProducts, setDashboardLowStockProducts] = useState([])

  // State Dashboard
  const [stockSummary, setStockSummary] = useState(null)
  const [stockSummaryLoading, setStockSummaryLoading] = useState(false)
  const [stockSummaryError, setStockSummaryError] = useState('')

  // State halaman Kasir
  const [saleProducts, setSaleProducts] = useState([])
  const [saleCart, setSaleCart] = useState([])
  const [saleSearch, setSaleSearch] = useState('')
  const [salePaidAmount, setSalePaidAmount] = useState('')
  const [saleNotes, setSaleNotes] = useState('')
  const [saleLoading, setSaleLoading] = useState(false)
  const [saleMessage, setSaleMessage] = useState('')
  const [saleError, setSaleError] = useState('')

  // State halaman Riwayat Penjualan
  const [sales, setSales] = useState(null)
  const [salesSearch, setSalesSearch] = useState('')
  const [salesPage, setSalesPage] = useState(1)
  const [salesPerPage] = useState(10)
  const [salesLoading, setSalesLoading] = useState(false)
  const [salesError, setSalesError] = useState('')
  const [selectedSale, setSelectedSale] = useState(null)
  const [thermalWidth, setThermalWidth] = useState('80mm')

  // State halaman Pembelian
  const [purchases, setPurchases] = useState(null)
  const [purchaseSearch, setPurchaseSearch] = useState('')
  const [purchasePage, setPurchasePage] = useState(1)
  const [purchasePerPage] = useState(10)
  const [purchaseRecordTotal, setPurchaseRecordTotal] = useState(0)
  const [purchaseLoading, setPurchaseLoading] = useState(false)
  const [purchaseError, setPurchaseError] = useState('')
  const [purchaseMessage, setPurchaseMessage] = useState('')
  const [selectedPurchase, setSelectedPurchase] = useState(null)

  const [showPurchaseForm, setShowPurchaseForm] = useState(false)
  const [savingPurchase, setSavingPurchase] = useState(false)
  const [purchaseSupplierId, setPurchaseSupplierId] = useState('')
  const [purchaseDate, setPurchaseDate] = useState(
    new Date().toISOString().slice(0, 16)
  )
  const [purchaseNotes, setPurchaseNotes] = useState('')
  const [purchaseCart, setPurchaseCart] = useState([])
  const [purchaseProductId, setPurchaseProductId] = useState('')
  const [purchaseQuantity, setPurchaseQuantity] = useState('1')
  const [purchasePrice, setPurchasePrice] = useState('')

  const [error, setError] = useState('')
  const [activeMenu, setActiveMenu] = useState('Dashboard')

  const [authChecking, setAuthChecking] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [profilePhoto, setProfilePhoto] = useState(() => localStorage.getItem('profile_photo') || '')
  const [showProfilePreview, setShowProfilePreview] = useState(false)
  const [photoScale, setPhotoScale] = useState(1)
  const [photoPosition, setPhotoPosition] = useState({ x: 0, y: 0 })
  const [photoDrag, setPhotoDrag] = useState(null)
  const [currentUser, setCurrentUser] = useState(null)
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
  })
    const [profileSaving, setProfileSaving] = useState(false)
    const [profileMessage, setProfileMessage] = useState('')
    const [profileError, setProfileError] = useState('')
    const [activeSettingsSection, setActiveSettingsSection] = useState('Data Diri')
  // State halaman Manajemen Pengguna
    const [users, setUsers] = useState([])
    const [usersLoading, setUsersLoading] = useState(false)
    const [usersError, setUsersError] = useState('')
    const [usersMessage, setUsersMessage] = useState('')
    const [userSaving, setUserSaving] = useState(false)
    const [showUserForm, setShowUserForm] = useState(false)
    const [editingUserId, setEditingUserId] = useState(null)

  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'kasir',
  })

  const [storeSettings, setStoreSettings] = useState({
  store_name: 'Nama Toko',
  address: '',
  phone: '',
  email: '',
  logo: '',
  })

  const [storeLogoFile, setStoreLogoFile] = useState(null)
  const [storeSaving, setStoreSaving] = useState(false)
  const [storeLoading, setStoreLoading] = useState(false)
  const [storeMessage, setStoreMessage] = useState('')
  const [storeError, setStoreError] = useState('')
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  })
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [authMode, setAuthMode] = useState('login')
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  })

    useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token = params.get('token')
    const email = params.get('email')

    if (window.location.pathname === '/reset-password' && token && email) {
      setAuthMode('reset')
      setResetToken(token)
      setAuthForm((prev) => ({
        ...prev,
        email,
      }))
    }
  }, [])

  useEffect(() => {
    if (!currentUser) return

    setProfileForm({
      name: currentUser.name || '',
      email: currentUser.email || '',
    })
  }, [currentUser])
  const [reportSummary, setReportSummary] = useState(null)
  const [reportSales, setReportSales] = useState(null)
  const [reportPurchases, setReportPurchases] = useState(null)

  const [reportSalesPage, setReportSalesPage] = useState(1)
  const [reportPurchasesPage, setReportPurchasesPage] = useState(1)

  const [reportDateFrom, setReportDateFrom] = useState('')
  const [reportDateTo, setReportDateTo] = useState('')
  const [reportLoading, setReportLoading] = useState(false)
  const [reportError, setReportError] = useState('')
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

  // State halaman Manajemen Stok
  const [stockMovements, setStockMovements] = useState([])
  const [stockProducts, setStockProducts] = useState([])
  const [stockSuppliers, setStockSuppliers] = useState([])
  const [stockFormLoading, setStockFormLoading] = useState(false)
  const [stockPage, setStockPage] = useState(1)
  const [stockPerPage, setStockPerPage] = useState(10)
  const [stockTotal, setStockTotal] = useState(0)
  const [stockSearch, setStockSearch] = useState('')
  const [stockDateFrom, setStockDateFrom] = useState('')
  const [stockDateTo, setStockDateTo] = useState('')
  const [stockLoading, setStockLoading] = useState(false)
  const [stockMessage, setStockMessage] = useState('')
  const [stockError, setStockError] = useState('')
  const [showStockForm, setShowStockForm] = useState(false)
  const [savingStock, setSavingStock] = useState(false)

  const [stockForm, setStockForm] = useState({
    product_id: '',
    quantity: '1',
    reason: '',
    notes: '',
    supplier_id: '',
  })

  useEffect(() => {
  async function checkAuthentication() {
    const token = localStorage.getItem('auth_token')

    if (!token) {
      setAuthChecking(false)
      return
    }

    try {
      const response = await apiFetch('/api/user')
      const result = await response.json()

      if (!response.ok) {
        localStorage.removeItem('auth_token')
        setIsAuthenticated(false)
        setCurrentUser(null)
        return
      }

      setCurrentUser(result.user)
      setProfilePhoto(result.profile_photo_url || '')
      setIsAuthenticated(true)
    } catch (error) {
      localStorage.removeItem('auth_token')
      setIsAuthenticated(false)
      setCurrentUser(null)
    } finally {
      setAuthChecking(false)
    }
  }

  checkAuthentication()
}, [])

  useEffect(() => {
  if (!isAuthenticated || activeMenu !== 'Supplier') return

  refreshSuppliers(supplierPage)
}, [isAuthenticated, activeMenu, supplierPage, supplierPerPage, supplierSearch])

   useEffect(() => {
  if (!isAuthenticated || activeMenu !== 'Pembelian') return

  refreshPurchases(purchasePage)
  }, [isAuthenticated, activeMenu, purchasePage, purchaseSearch])

  useEffect(() => {
  if (!isAuthenticated || activeMenu !== 'Riwayat Penjualan') return

  refreshSales(salesPage)
  }, [isAuthenticated, activeMenu, salesPage, salesSearch])

  useEffect(() => {
  if (!isAuthenticated || activeMenu !== 'Produk') return

  refreshProducts(productPage)
  }, [isAuthenticated, activeMenu, productPage, productPerPage, productSearch])

  useEffect(() => {
  if (
    !isAuthenticated ||
    (activeMenu !== 'Stok Masuk' && activeMenu !== 'Stok Keluar')
  ) {
    return
  }

  refreshStockMovements(stockPage)
}, [
  isAuthenticated,
  activeMenu,
  stockPage,
  stockPerPage,
  stockSearch,
  stockDateFrom,
  stockDateTo,
])

    useEffect(() => {
  if (!isAuthenticated || activeMenu !== 'Dashboard') return

  refreshDashboardData()
  refreshStockSummary()
}, [isAuthenticated, activeMenu, currentUser?.role])

  useEffect(() => {
  if (!isAuthenticated || activeMenu !== 'Laporan') return

    refreshReport()
  }, [
    isAuthenticated,
    activeMenu,
    reportDateFrom,
    reportDateTo,
    reportSalesPage,
    reportPurchasesPage,
  ])

  // Mengambil produk untuk halaman Kasir
  useEffect(() => {
  if (!isAuthenticated || activeMenu !== 'Penjualan') return

    let cancelled = false

    async function fetchSaleProducts() {
      try {
        setSaleError('')

        const response = await apiFetch('/api/products?per_page=100')
        const result = await response.json()

        if (!response.ok) {
          throw new Error(
            result.message || 'Gagal mengambil daftar produk kasir.'
          )
        }

        if (!cancelled) {
          setSaleProducts(
            (result.data || []).filter((product) => product.is_active)
          )
        }
      } catch (error) {
        if (!cancelled) {
          setSaleError(
            error.message || 'Gagal mengambil daftar produk kasir.'
          )
        }
      }
    }

    fetchSaleProducts()

    return () => {
      cancelled = true
    }
  }, [isAuthenticated, activeMenu])

  // Menambahkan produk ke keranjang kasir
  function addSaleItem(product) {
    setSaleError('')
    setSaleMessage('')

    setSaleCart((currentCart) => {
      const existingItem = currentCart.find(
        (item) => item.id === product.id
      )

      if (existingItem) {
        if (existingItem.quantity >= Number(product.stock)) {
          setSaleError(
            `Stok ${product.name} hanya tersedia ${product.stock}.`
          )
          return currentCart
        }

        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      if (Number(product.stock) < 1) {
        setSaleError(`Stok ${product.name} habis.`)
        return currentCart
      }

      return [
        ...currentCart,
        {
          id: product.id,
          code: product.code,
          name: product.name,
          price: Number(product.selling_price),
          stock: Number(product.stock),
          quantity: 1,
        },
      ]
    })
  }

  // Mengubah jumlah produk di keranjang
  function updateSaleQuantity(productId, quantityValue) {
    const quantity = Number(quantityValue)

    if (!Number.isInteger(quantity) || quantity < 1) {
      return
    }

    setSaleCart((currentCart) => {
      const item = currentCart.find(
        (cartItem) => cartItem.id === productId
      )

      if (!item || quantity > item.stock) {
        setSaleError(
          `Jumlah melebihi stok tersedia (${item?.stock ?? 0}).`
        )
        return currentCart
      }

      setSaleError('')

      return currentCart.map((cartItem) =>
        cartItem.id === productId
          ? { ...cartItem, quantity }
          : cartItem
      )
    })
  }

  // Menghapus produk dari keranjang
  function removeSaleItem(productId) {
    setSaleCart((currentCart) =>
      currentCart.filter((item) => item.id !== productId)
    )
    setSaleError('')
  }

    // Menambahkan produk ke keranjang pembelian
  function addPurchaseItem() {
    setPurchaseError('')
    setPurchaseMessage('')

    const product = products?.find(
      (item) => item.id === Number(purchaseProductId)
    )

    if (!product) {
      setPurchaseError('Pilih produk terlebih dahulu.')
      return
    }

    const quantity = Number(purchaseQuantity)
    const price = Number(purchasePrice)

    if (!Number.isInteger(quantity) || quantity < 1) {
      setPurchaseError('Jumlah pembelian minimal 1.')
      return
    }

    if (!Number.isFinite(price) || price < 0) {
      setPurchaseError('Harga beli tidak valid.')
      return
    }

    setPurchaseCart((currentCart) => {
      const existingItem = currentCart.find(
        (item) => item.id === product.id
      )

      if (existingItem) {
        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity, price }
            : item
        )
      }

      return [
        ...currentCart,
        {
          id: product.id,
          code: product.code,
          name: product.name,
          quantity,
          price,
        },
      ]
    })

    setPurchaseProductId('')
    setPurchaseQuantity('1')
    setPurchasePrice('')
  }

  // Mengubah jumlah produk dalam keranjang pembelian
  function updatePurchaseQuantity(productId, quantityValue) {
    const quantity = Number(quantityValue)

    if (!Number.isInteger(quantity) || quantity < 1) return

    setPurchaseCart((currentCart) =>
      currentCart.map((item) =>
        item.id === productId ? { ...item, quantity } : item
      )
    )
  }

  // Mengubah harga beli produk dalam keranjang
  function updatePurchasePrice(productId, priceValue) {
    const price = Number(priceValue)

    if (!Number.isFinite(price) || price < 0) return

    setPurchaseCart((currentCart) =>
      currentCart.map((item) =>
        item.id === productId ? { ...item, price } : item
      )
    )
  }

  // Menghapus produk dari keranjang pembelian
  function removePurchaseItem(productId) {
    setPurchaseCart((currentCart) =>
      currentCart.filter((item) => item.id !== productId)
    )
  }

  // Menghitung total nilai pembelian
  const purchaseGrandTotal = purchaseCart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  // Menghitung total belanja dan kembalian
  const saleTotal = saleCart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  const salePaid = Number(salePaidAmount) || 0
  const saleChange = Math.max(0, salePaid - saleTotal)
  const salePaymentShortfall = Math.max(0, saleTotal - salePaid)

  const formatRupiah = (amount) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount)

  // Menyimpan perubahan Data Diri ke Laravel
  async function handleProfileUpdate(event) {
    event.preventDefault()

    setProfileSaving(true)
    setProfileMessage('')
    setProfileError('')

    try {
      const response = await apiFetch('/api/user/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: profileForm.name.trim(),
          email: profileForm.email.trim(),
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat().join(' ')
          : result.message

        throw new Error(
          validationMessage || 'Gagal memperbarui Data Diri.'
        )
      }

      setCurrentUser(result.user)
      setProfileMessage('Data diri berhasil diperbarui.')
    } catch (error) {
      setProfileError(
        error.message || 'Terjadi kesalahan saat menyimpan Data Diri.'
      )
    } finally {
      setProfileSaving(false)
    }
  }

    async function loadStoreSettings() {
    setStoreLoading(true)
    setStoreError('')

    try {
      const response = await apiFetch('/api/store-settings', {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || 'Gagal mengambil informasi toko.'
        )
      }

      setStoreSettings({
        store_name: result.store_name || 'Nama Toko',
        address: result.address || '',
        phone: result.phone || '',
        email: result.email || '',
        logo: result.logo || '',
      })
    } catch (error) {
      setStoreError(
        error.message || 'Terjadi kesalahan saat mengambil informasi toko.'
      )
    } finally {
      setStoreLoading(false)
    }
  }

  // Mengambil daftar pengguna
  async function loadUsers() {
    setUsersLoading(true)
    setUsersError('')

    try {
      const response = await apiFetch('/api/users', {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || 'Gagal mengambil daftar pengguna.'
        )
      }

      setUsers(result)
    } catch (error) {
      setUsersError(
        error.message || 'Terjadi kesalahan saat mengambil daftar pengguna.'
      )
    } finally {
      setUsersLoading(false)
    }
  }

  // Menambahkan pengguna baru
  async function handleUserCreate(event) {
    event.preventDefault()

    setUserSaving(true)
    setUsersError('')
    setUsersMessage('')

    try {
      const response = await apiFetch('/api/users', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userForm),
      })

      const result = await response.json()

      if (!response.ok) {
        if (result.errors) {
          const firstError = Object.values(result.errors)[0]?.[0]
          throw new Error(firstError || 'Data pengguna tidak valid.')
        }

        throw new Error(
          result.message || 'Gagal menambahkan pengguna.'
        )
      }

      setUsersMessage(
        result.message || 'Pengguna berhasil ditambahkan.'
      )

      setUserForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'kasir',
      })

      setShowUserForm(false)

      await loadUsers()
    } catch (error) {
      setUsersError(
        error.message || 'Terjadi kesalahan saat menambahkan pengguna.'
      )
    } finally {
      setUserSaving(false)
    }
  }

  // Membuka form edit pengguna
  function handleUserEdit(user) {
    setUsersError('')
    setUsersMessage('')

    setEditingUserId(user.id)

    setUserForm({
      name: user.name,
      email: user.email,
      password: '',
      password_confirmation: '',
      role: user.role,
    })

    setShowUserForm(true)
  }

  // Memperbarui data pengguna
  async function handleUserUpdate(event) {
    event.preventDefault()

    if (!editingUserId) return

    setUserSaving(true)
    setUsersError('')
    setUsersMessage('')

    try {
      const response = await apiFetch(`/api/users/${editingUserId}`, {
        method: 'PUT',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: userForm.name,
          email: userForm.email,
          role: userForm.role,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        if (result.errors) {
          const firstError = Object.values(result.errors)[0]?.[0]
          throw new Error(firstError || 'Data pengguna tidak valid.')
        }

        throw new Error(
          result.message || 'Gagal memperbarui data pengguna.'
        )
      }

      setUsersMessage(
        result.message || 'Data pengguna berhasil diperbarui.'
      )

      setShowUserForm(false)
      setEditingUserId(null)

      setUserForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'kasir',
      })

      await loadUsers()
    } catch (error) {
      setUsersError(
        error.message || 'Terjadi kesalahan saat memperbarui pengguna.'
      )
    } finally {
      setUserSaving(false)
    }
  }

    // Mengaktifkan atau menonaktifkan akun pengguna
  async function handleUserStatusChange(user) {
    const nextStatus = !user.is_active

    const confirmed = window.confirm(
      nextStatus
        ? `Aktifkan akun ${user.name}?`
        : `Nonaktifkan akun ${user.name}?`
    )

    if (!confirmed) return

    setUsersError('')
    setUsersMessage('')

    try {
      const response = await apiFetch(`/api/users/${user.id}/status`, {
        method: 'PATCH',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          is_active: nextStatus,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || 'Gagal mengubah status akun.'
        )
      }

      setUsersMessage(
        result.message || 'Status akun berhasil diperbarui.'
      )

      await loadUsers()
    } catch (error) {
      setUsersError(
        error.message || 'Terjadi kesalahan saat mengubah status akun.'
      )
    }
  }

    async function handleStoreSettingsUpdate(event) {
    event.preventDefault()

    setStoreSaving(true)
    setStoreMessage('')
    setStoreError('')

    try {
      const formData = new FormData()

      formData.append('store_name', storeSettings.store_name.trim())
      formData.append('address', storeSettings.address)
      formData.append('phone', storeSettings.phone)
      formData.append('email', storeSettings.email)

      if (storeLogoFile) {
        formData.append('logo', storeLogoFile)
      }

      const response = await apiFetch('/api/store-settings', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat().join(' ')
          : result.message

        throw new Error(
          validationMessage || 'Gagal menyimpan informasi toko.'
        )
      }

      setStoreSettings({
        store_name: result.data.store_name || 'Nama Toko',
        address: result.data.address || '',
        phone: result.data.phone || '',
        email: result.data.email || '',
        logo: result.data.logo || '',
      })

      setStoreLogoFile(null)
      setStoreMessage('Informasi toko berhasil diperbarui.')
    } catch (error) {
      setStoreError(
        error.message || 'Terjadi kesalahan saat menyimpan informasi toko.'
      )
    } finally {
      setStoreSaving(false)
    }
  }

    useEffect(() => {
    if (
      activeSettingsSection === 'Informasi Toko' &&
      currentUser?.role === 'admin'
    ) {
      loadStoreSettings()
    }
  }, [activeSettingsSection, currentUser?.role])

  // Memuat daftar pengguna saat halaman Manajemen Pengguna dibuka
  useEffect(() => {
    if (
      activeSettingsSection === 'Manajemen Pengguna' &&
      currentUser?.role === 'admin'
    ) {
      loadUsers()
    }
  }, [activeSettingsSection, currentUser?.role])

  // Mengubah password akun pengguna
  async function handlePasswordUpdate(event) {
    event.preventDefault()

    setPasswordSaving(true)
    setPasswordMessage('')
    setPasswordError('')

    try {
      const response = await apiFetch('/api/user/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(passwordForm),
      })

      const result = await response.json()

      if (!response.ok) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat().join(' ')
          : result.message

        throw new Error(
          validationMessage || 'Gagal mengubah password.'
        )
      }

      setPasswordForm({
        current_password: '',
        password: '',
        password_confirmation: '',
      })

      setPasswordMessage('Password berhasil diperbarui.')
    } catch (error) {
      setPasswordError(
        error.message || 'Terjadi kesalahan saat mengubah password.'
      )
    } finally {
      setPasswordSaving(false)
    }
  }

  // Menyimpan transaksi kasir ke Laravel
    async function submitSale() {
      setSaleError('')
      setSaleMessage('')

      if (saleCart.length === 0) {
        setSaleError('Keranjang belanja masih kosong.')
        return
      }

      if (salePaid < saleTotal) {
        setSaleError('Pembayaran kurang dari total belanja.')
        return
      }

      setSaleLoading(true)

      try {
        const cartSnapshot = saleCart.map((item) => ({ ...item }))

        const response = await apiFetch('/api/sales', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            items: cartSnapshot.map((item) => ({
              product_id: item.id,
              quantity: item.quantity,
            })),
            paid_amount: salePaid,
            notes: saleNotes.trim() || null,
          }),
        })

        const result = await response.json()

        if (!response.ok) {
          const validationMessages = result.errors
            ? Object.values(result.errors).flat().join(' ')
            : ''

          throw new Error(
            validationMessages ||
            result.message ||
            'Transaksi gagal disimpan.'
          )
        }

        const savedSale = result.data

        // Perbarui stok pada daftar produk di browser.
        setSaleProducts((currentProducts) =>
          currentProducts.map((product) => {
            const soldItem = cartSnapshot.find(
              (item) => item.id === product.id
            )

            return soldItem
              ? {
                  ...product,
                  stock: Number(product.stock) - soldItem.quantity,
                }
              : product
          })
        )

        setSaleCart([])
        setSalePaidAmount('')
        setSaleNotes('')

        setSaleMessage(
          `Transaksi berhasil! Invoice: ${
            savedSale?.invoice_number || '-'
          }. Total: ${formatRupiah(Number(savedSale?.total_amount || 0))}. ` +
          `Kembalian: ${formatRupiah(Number(savedSale?.change_amount || 0))}.`
        )
      } catch (error) {
        setSaleError(
          error.message || 'Terjadi kesalahan saat menyimpan transaksi.'
        )
      } finally {
        setSaleLoading(false)
      }
    }

  // Menyimpan transaksi pembelian ke Laravel
  async function submitPurchase() {
    setPurchaseError('')
    setPurchaseMessage('')

    if (!purchaseSupplierId) {
      setPurchaseError('Pilih supplier terlebih dahulu.')
      return
    }

    if (purchaseCart.length === 0) {
      setPurchaseError('Keranjang pembelian masih kosong.')
      return
    }

    setSavingPurchase(true)

    try {
      const cartSnapshot = purchaseCart.map((item) => ({ ...item }))

      const response = await apiFetch('/api/purchases', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          supplier_id: Number(purchaseSupplierId),
          purchase_date: purchaseDate || null,
          items: cartSnapshot.map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
            price: item.price,
          })),
          notes: purchaseNotes.trim() || null,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        const validationMessages = result.errors
          ? Object.values(result.errors).flat().join(' ')
          : ''

        throw new Error(
          validationMessages ||
          result.message ||
          'Transaksi pembelian gagal disimpan.'
        )
      }

      const savedPurchase = result.data

      await refreshProducts()
      await refreshPurchases(purchasePage)

      setPurchaseCart([])
      setPurchaseSupplierId('')
      setPurchaseNotes('')
      setPurchaseProductId('')
      setPurchaseQuantity('1')
      setPurchasePrice('')
      setShowPurchaseForm(false)

      setPurchaseMessage(
        `Pembelian berhasil! Invoice: ${
          savedPurchase?.invoice_number || '-'
        }. Total: ${formatRupiah(
          Number(savedPurchase?.total_amount || 0)
        )}. Stok produk berhasil diperbarui.`
      )
    } catch (error) {
      setPurchaseError(
        error.message || 'Terjadi kesalahan saat menyimpan pembelian.'
      )
    } finally {
      setSavingPurchase(false)
    }
  }

  const roleLabel =
  currentUser?.role === 'admin'
    ? 'Administrator'
    : currentUser?.role === 'kasir'
      ? 'Kasir'
      : currentUser?.role === 'pengelola_stok'
        ? 'Pengelola Stok'
        : 'Pengguna'

  const totalCategories = dashboardCategoryTotal ?? 0
  const totalProducts = dashboardProductTotal ?? 0
  const lowStockProducts = dashboardLowStockProducts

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

    async function refreshDashboardData() {
      try {
        const requests = [
          apiFetch('/api/products?per_page=100', {
            headers: { Accept: 'application/json' },
          }),
        ]

        // Kategori hanya bisa diakses admin dan pengelola stok
        const canViewCategories = ['admin', 'pengelola_stok'].includes(
          currentUser?.role
        )

        if (canViewCategories) {
          requests.push(
            apiFetch('/api/categories', {
              headers: { Accept: 'application/json' },
            })
          )
        }

        const responses = await Promise.all(requests)
        const productResponse = responses[0]

        if (!productResponse.ok) {
          throw new Error('Gagal mengambil ringkasan produk.')
        }

        const productResult = await productResponse.json()

        setDashboardProductTotal(productResult.total ?? 0)
        setDashboardLowStockProducts(
          (productResult.data ?? []).filter(
            (product) =>
              Number(product.stock) <= Number(product.minimum_stock)
          )
        )

        if (canViewCategories) {
          const categoryResponse = responses[1]

          if (!categoryResponse.ok) {
            throw new Error('Gagal mengambil ringkasan kategori.')
          }

          const categoryResult = await categoryResponse.json()
          setDashboardCategoryTotal(categoryResult.total ?? 0)
        } else {
          setDashboardCategoryTotal(0)
        }
      } catch (error) {
        console.error('Dashboard summary error:', error)
      }
    }

  async function refreshProducts() {
    const response = await apiFetch('/api/products', {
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

      const response = await apiFetch(`/api/suppliers?${params}`, {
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

    // Mengambil riwayat transaksi pembelian dari Laravel
  async function refreshPurchases(page = purchasePage) {
    setPurchaseLoading(true)
    setPurchaseError('')

    try {
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(purchasePerPage),
        search: purchaseSearch.trim(),
      })

      const response = await apiFetch(`/api/purchases?${params.toString()}`, {
        headers: {
          Accept: 'application/json',
        },
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal mengambil data pembelian.')
      }

      setPurchases(result.data ?? [])
      setPurchaseRecordTotal(result.total ?? 0)
      setPurchasePage(result.current_page ?? page)
    } catch (err) {
      setPurchaseError(err.message || 'Gagal memuat data pembelian.')
    } finally {
      setPurchaseLoading(false)
    }
  }

  // Mengambil riwayat transaksi penjualan dari Laravel
  async function refreshSales(page = salesPage) {
    setSalesLoading(true)
    setSalesError('')

    try {
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(salesPerPage),
        search: salesSearch.trim(),
      })

      const response = await apiFetch(`/api/sales?${params.toString()}`, {
        headers: {
          Accept: 'application/json',
        },
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || 'Gagal mengambil riwayat penjualan.'
        )
      }

      setSales(result)
    } catch (error) {
      setSalesError(
        error.message || 'Terjadi kesalahan saat mengambil riwayat penjualan.'
      )
    } finally {
      setSalesLoading(false)
    }
  }

  async function refreshStockMovements(page = stockPage) {
    setStockLoading(true)
    setStockError('')

    try {
      const movementType =
        activeMenu === 'Stok Masuk' ? 'in' : 'out'

      const params = new URLSearchParams({
        page: String(page),
        per_page: String(stockPerPage),
        search: stockSearch.trim(),
        movement_type: movementType,
      })

      if (stockDateFrom) {
        params.set('date_from', stockDateFrom)
      }

      if (stockDateTo) {
        params.set('date_to', stockDateTo)
      }

      const response = await apiFetch(
        `/api/stock-movements?${params}`,
        {
          headers: {
            Accept: 'application/json',
          },
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || 'Gagal mengambil riwayat pergerakan stok.'
        )
      }

      setStockMovements(result.data ?? [])
      setStockTotal(result.total ?? 0)
      setStockPage(result.current_page ?? page)
    } catch (err) {
      setStockError(
        err.message || 'Gagal memuat riwayat pergerakan stok.'
      )
    } finally {
      setStockLoading(false)
    }
  }

    async function refreshReport() {
    setReportLoading(true)
    setReportError('')

    try {
      const summaryParams = new URLSearchParams()
      const salesParams = new URLSearchParams()
      const purchasesParams = new URLSearchParams()

      if (reportDateFrom) {
        summaryParams.set('date_from', reportDateFrom)
        salesParams.set('date_from', reportDateFrom)
        purchasesParams.set('date_from', reportDateFrom)
      }

      if (reportDateTo) {
        summaryParams.set('date_to', reportDateTo)
        salesParams.set('date_to', reportDateTo)
        purchasesParams.set('date_to', reportDateTo)
      }

      salesParams.set('page', reportSalesPage)
      purchasesParams.set('page', reportPurchasesPage)

      const summaryQuery = summaryParams.toString()
      const salesQuery = salesParams.toString()
      const purchasesQuery = purchasesParams.toString()

      const [summaryResponse, salesResponse, purchasesResponse] =
        await Promise.all([
          apiFetch(`/api/reports/summary${summaryQuery ? `?${summaryQuery}` : ''}`, {
            headers: { Accept: 'application/json' },
          }),
          apiFetch(`/api/reports/sales?${salesQuery}`, {
            headers: { Accept: 'application/json' },
          }),
          apiFetch(`/api/reports/purchases?${purchasesQuery}`, {
            headers: { Accept: 'application/json' },
          }),
        ])

      const [summaryResult, salesResult, purchasesResult] =
        await Promise.all([
          summaryResponse.json(),
          salesResponse.json(),
          purchasesResponse.json(),
        ])

      if (!summaryResponse.ok) {
        throw new Error(summaryResult.message || 'Gagal mengambil ringkasan laporan.')
      }

      if (!salesResponse.ok) {
        throw new Error(salesResult.message || 'Gagal mengambil laporan penjualan.')
      }

      if (!purchasesResponse.ok) {
        throw new Error(purchasesResult.message || 'Gagal mengambil laporan pembelian.')
      }

      setReportSummary(summaryResult)
      setReportSales(salesResult)
      setReportPurchases(purchasesResult)
    } catch (error) {
      setReportError(error.message || 'Terjadi kesalahan saat mengambil laporan.')
    } finally {
      setReportLoading(false)
    }
  }

    async function refreshStockSummary() {
    setStockSummaryLoading(true)
    setStockSummaryError('')

    try {
      const response = await apiFetch('/api/dashboard/stock-summary', {
        headers: {
          Accept: 'application/json',
        },
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || 'Gagal mengambil ringkasan stok.'
        )
      }

      setStockSummary(result)
    } catch (err) {
      setStockSummaryError(
        err.message || 'Gagal memuat ringkasan stok.'
      )
    } finally {
      setStockSummaryLoading(false)
    }
  }

  async function openStockForm() {
    setStockError('')
    setStockMessage('')
    setStockFormLoading(true)

    try {
      const [productResponse, supplierResponse] = await Promise.all([
        apiFetch('/api/products?per_page=100', {
          headers: { Accept: 'application/json' },
        }),
        apiFetch('/api/suppliers?per_page=100', {
          headers: { Accept: 'application/json' },
        }),
      ])

      const [productResult, supplierResult] = await Promise.all([
        productResponse.json(),
        supplierResponse.json(),
      ])

      if (!productResponse.ok) {
        throw new Error(
          productResult.message || 'Gagal mengambil daftar produk.'
        )
      }

      if (!supplierResponse.ok) {
        throw new Error(
          supplierResult.message || 'Gagal mengambil daftar supplier.'
        )
      }

      setStockProducts(productResult.data ?? [])
      setStockSuppliers(supplierResult.data ?? [])

      setStockForm({
        product_id: '',
        quantity: '1',
        reason: '',
        notes: '',
        supplier_id: '',
      })

      setShowStockForm(true)
    } catch (err) {
      setStockError(
        err.message || 'Gagal menyiapkan form transaksi stok.'
      )
    } finally {
      setStockFormLoading(false)
    }
  }

  async function handleSaveStock(e) {
    e.preventDefault()

    setSavingStock(true)
    setStockError('')
    setStockMessage('')

    try {
      const movementType =
        activeMenu === 'Stok Masuk' ? 'in' : 'out'

      const payload = {
        product_id: Number(stockForm.product_id),
        movement_type: movementType,
        quantity: Number(stockForm.quantity),
        reason: stockForm.reason.trim(),
        notes: stockForm.notes.trim() || null,
      }

      // Supplier hanya dikirim jika dipilih pada Stok Masuk.
      if (movementType === 'in' && stockForm.supplier_id) {
        payload.supplier_id = Number(stockForm.supplier_id)
      }

      const response = await apiFetch('/api/stock-movements', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (!response.ok) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat().join('\n')
          : result.message

        throw new Error(
          validationMessage || 'Gagal menyimpan transaksi stok.'
        )
      }

      setStockMessage(
        result.message ||
          (movementType === 'in'
            ? 'Stok masuk berhasil dicatat.'
            : 'Stok keluar berhasil dicatat.')
      )

      setStockForm({
        product_id: '',
        quantity: '1',
        reason: '',
        notes: '',
        supplier_id: '',
      })

      setShowStockForm(false)

      // Muat ulang riwayat stok.
      await refreshStockMovements(1)

      // Perbarui daftar produk agar stok terbaru tampil di halaman Produk.
      const productResponse = await apiFetch('/api/products', {
        headers: { Accept: 'application/json' },
      })

      const productResult = await productResponse.json()

      if (productResponse.ok) {
        setProducts(productResult.data ?? [])
      }
    } catch (err) {
      setStockError(
        err.message || 'Terjadi kesalahan saat menyimpan transaksi stok.'
      )
    } finally {
      setSavingStock(false)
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

      const response = await apiFetch(url, {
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
    const response = await apiFetch(`/api/suppliers/${supplier.id}`, {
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

      const response = await apiFetch(url, {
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
      const response = await apiFetch(`/api/products/${product.id}`, {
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

      const response = await apiFetch(url, {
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

      const refreshResponse = await apiFetch('/api/categories')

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

      const response = await apiFetch(`/api/products?${params}`, {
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
      const response = await apiFetch(`/api/categories/${category.id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menghapus kategori.')
      }

      const refreshResponse = await apiFetch('/api/categories')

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

    const printInvoice = (type) => {
    document.body.dataset.printType = type
    document.body.dataset.printWidth = thermalWidth

    const cleanup = () => {
      delete document.body.dataset.printType
      delete document.body.dataset.printWidth
      window.removeEventListener('afterprint', cleanup)
    }

    window.addEventListener('afterprint', cleanup)
    window.print()
  }

  async function handleAuthSubmit(event) {
  event.preventDefault()

  setAuthLoading(true)
  setAuthError('')

  const endpoint =
    authMode === 'login' ? '/api/login' : '/api/register'

  try {
    const response = await apiFetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(authForm),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(
        result.message || 'Autentikasi gagal. Periksa kembali data.'
      )
    }

    localStorage.setItem('auth_token', result.token)
    setCurrentUser(result.user)
    setIsAuthenticated(true)

    setAuthForm({
      name: '',
      email: '',
      password: '',
      password_confirmation: '',
    })

    setActiveMenu('Dashboard')
  } catch (error) {
    setAuthError(error.message || 'Terjadi kesalahan.')
  } finally {
    setAuthLoading(false)
  }
}

async function handleForgotPassword(event) {
  event.preventDefault()

  setAuthLoading(true)
  setAuthError('')
  setAuthMessage('')

  try {
    const response = await apiFetch('/api/forgot-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        email: authForm.email,
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(
        result.message || 'Gagal meminta tautan reset password.'
      )
    }

    setAuthMessage(result.message)
  } catch (error) {
    setAuthError(error.message || 'Terjadi kesalahan.')
  } finally {
    setAuthLoading(false)
  }
}

async function handleResetPassword(event) {
  event.preventDefault()

  setAuthLoading(true)
  setAuthError('')
  setAuthMessage('')

  try {
    const response = await apiFetch('/api/reset-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        email: authForm.email,
        token: resetToken,
        password: authForm.password,
        password_confirmation: authForm.password_confirmation,
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(
        result.message || 'Gagal memperbarui password.'
      )
    }

    setAuthMode('login')
    setAuthForm({
      name: '',
      email: authForm.email,
      password: '',
      password_confirmation: '',
    })
    setAuthMessage(result.message)
    setResetToken('')
    window.history.replaceState({}, document.title, '/')
  } catch (error) {
    setAuthError(error.message || 'Terjadi kesalahan.')
  } finally {
    setAuthLoading(false)
  }
}


async function handleLogout() {
  try {
    await apiFetch('/api/logout', {
      method: 'POST',
    })
  } catch (error) {
    console.error('Logout error:', error)
  } finally {
    localStorage.removeItem('auth_token')
    setIsAuthenticated(false)
    setCurrentUser(null)
    setActiveMenu('Dashboard')
    setCategories(null)
    setProducts(null)
    setSuppliers(null)
    setPurchases(null)
    setStockMovements([])
    setSaleProducts([])
    setSaleCart([])
    setSaleMessage('')
    setSaleError('')
    setError('')
  }
}

const isLoading =
  dashboardCategoryTotal === null ||
  dashboardProductTotal === null

if (authChecking) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#081426] text-slate-300">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
        <p className="text-sm">Memeriksa autentikasi...</p>
      </div>
    </div>
  )
}

if (!isAuthenticated) {
  const isLogin = authMode === 'login'
  const isRegister = authMode === 'register'
  const isForgot = authMode === 'forgot'
  const isReset = authMode === 'reset'

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#081426] px-4 py-10 text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-700/60 bg-[#0b172b] p-8 shadow-2xl shadow-black/30">
        <div className="mb-8 text-center">
          <div className="mb-3 text-4xl text-indigo-400">◈</div>
          <h1 className="text-2xl font-bold">
            Retail<span className="text-indigo-400">System</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {isLogin && 'Masuk ke akun Anda untuk melanjutkan'}
            {isRegister && 'Buat akun untuk mengakses sistem'}
            {isForgot && 'Masukkan email untuk menerima tautan reset password'}
            {isReset && 'Buat password baru untuk akun Anda'}
          </p>
        </div>

        <form
          onSubmit={
            isForgot
              ? handleForgotPassword
              : isReset
                ? handleResetPassword
                : handleAuthSubmit
          }
          className="space-y-5"
        >
          {isRegister && (
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Nama Lengkap
              </label>
              <input
                required
                type="text"
                value={authForm.name}
                onChange={(e) =>
                  setAuthForm({ ...authForm, name: e.target.value })
                }
                placeholder="Masukkan nama lengkap"
                className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm outline-none transition focus:border-indigo-500"
              />
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Email
            </label>
            <input
              required
              type="email"
              readOnly={isReset}
              value={authForm.email}
              onChange={(e) =>
                setAuthForm({ ...authForm, email: e.target.value })
              }
              placeholder="nama@email.com"
              className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm outline-none transition focus:border-indigo-500 read-only:opacity-60"
            />
          </div>

          {!isForgot && (
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                {isReset ? 'Password Baru' : 'Password'}
              </label>
              <input
                required
                type="password"
                minLength={8}
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({ ...authForm, password: e.target.value })
                }
                placeholder="Minimal 8 karakter"
                className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm outline-none transition focus:border-indigo-500"
              />
            </div>
          )}

          {(isRegister || isReset) && (
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Konfirmasi Password
              </label>
              <input
                required
                type="password"
                minLength={8}
                value={authForm.password_confirmation}
                onChange={(e) =>
                  setAuthForm({
                    ...authForm,
                    password_confirmation: e.target.value,
                  })
                }
                placeholder="Ulangi password baru"
                className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm outline-none transition focus:border-indigo-500"
              />
            </div>
          )}

          {authError && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {authError}
            </div>
          )}

          {authMessage && (
            <div className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-400">
              {authMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {authLoading
              ? 'Memproses...'
              : isLogin
                ? 'Masuk'
                : isRegister
                  ? 'Daftar'
                  : isForgot
                    ? 'Kirim Tautan Reset'
                    : 'Simpan Password Baru'}
          </button>
        </form>

        {isLogin && (
          <div className="mt-4 text-right">
            <button
              type="button"
              onClick={() => {
                setAuthMode('forgot')
                setAuthError('')
                setAuthMessage('')
              }}
              className="text-sm font-semibold text-indigo-400 hover:text-indigo-300"
            >
              Lupa Password?
            </button>
          </div>
        )}

        {(isForgot || isReset) && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login')
                setAuthError('')
                setAuthMessage('')
                setResetToken('')
                setAuthForm({
                  name: '',
                  email: authForm.email,
                  password: '',
                  password_confirmation: '',
                })
                window.history.replaceState({}, document.title, '/')
              }}
              className="text-sm font-semibold text-indigo-400 hover:text-indigo-300"
            >
              Kembali ke halaman login
            </button>
          </div>
        )}

        {(isLogin || isRegister) && (
          <div className="mt-6 text-center text-sm text-slate-400">
            {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}
            <button
              type="button"
              onClick={() => {
                setAuthMode(isLogin ? 'register' : 'login')
                setAuthError('')
                setAuthMessage('')
                setAuthForm({
                  name: '',
                  email: '',
                  password: '',
                  password_confirmation: '',
                })
              }}
              className="ml-2 font-semibold text-indigo-400 hover:text-indigo-300"
            >
              {isLogin ? 'Daftar sekarang' : 'Masuk di sini'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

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
            <span className="text-3xl text-indigo-400">◈</span>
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
          {menuGroups
            .filter((group) =>
              group.items.some((item) =>
                roleMenuAccess[item.label]?.includes(currentUser?.role)
              )
            )
            .map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.18em] text-slate-500">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items
                  .filter((item) =>
                    roleMenuAccess[item.label]?.includes(currentUser?.role)
                  )
                  .map((item) => (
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

          <div className="relative ml-auto">
          <button
            type="button"
            onClick={() => setProfileMenuOpen(!profileMenuOpen)}
            className="flex items-center gap-3 rounded-xl border border-slate-700/60 bg-slate-800/50 p-2 transition hover:bg-slate-800"
          >
            {profilePhoto ? (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false)
                      setShowProfilePreview(true)
                    }}
                    className="rounded-full transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    title="Lihat foto profil"
                  >
                    <img
                      src={profilePhoto}
                      alt="Foto profil"
                      className="h-10 w-10 rounded-full border border-slate-600 object-cover"
                    />
                  </button>
                ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-indigo-600 text-lg font-bold text-white">
                A
              </div>
            )}

            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold">{roleLabel}</p>
              <p className="text-xs text-slate-500">Retail Management</p>
            </div>

            <span className="text-xs text-slate-400">⌄</span>
          </button>

          {profileMenuOpen && (
            <div className="absolute right-0 top-full z-[80] mt-3 w-64 overflow-hidden rounded-xl border border-slate-700 bg-[#0b172b] shadow-2xl">
              <div className="border-b border-slate-700/60 p-4">
                <p className="font-semibold text-white">{roleLabel}</p>
                <p className="mt-1 text-xs text-slate-400">
                  Retail Management
                </p>
              </div>

              <label className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800">
                <span className="text-lg">📷</span>
                <span>Ubah foto profil</span>
                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                    const file = e.target.files?.[0]

                    if (!file) return

                    if (file.size > 2 * 1024 * 1024) {
                      alert('Ukuran foto maksimal 2 MB.')
                      e.target.value = ''
                      return
                    }

                    const formData = new FormData()
                    formData.append('name', currentUser.name)
                    formData.append('email', currentUser.email)
                    formData.append('profile_photo', file)

                    try {
                      const response = await apiFetch('/api/user/profile', {
                        method: 'POST',
                        body: formData,
                      })

                      const result = await response.json()

                      if (!response.ok) {
                        throw new Error(
                          result.message || 'Gagal mengunggah foto profil.'
                        )
                      }

                      setCurrentUser(result.user)

                      const photoUrl = result.profile_photo_url
                      ? new URL(
                          result.profile_photo_url,
                          'http://localhost:8000'
                        ).href
                      : ''

                      setProfilePhoto(photoUrl)

                      alert('Foto profil berhasil diperbarui.')
                    } catch (error) {
                      alert(error.message)
                    } finally {
                      e.target.value = ''
                    }
                  }}
                />
              </label>

              {profilePhoto && (
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem('profile_photo')
                    setProfilePhoto('')
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
                >
                  <span>🗑️</span>
                  Hapus foto profil
                </button>
              )}

              <div className="border-t border-slate-700/60 p-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                >
                  <span>↪</span>
                  Logout
                </button>
              </div>
            </div>
          )}

      {showProfilePreview && profilePhoto && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => {
            setShowProfilePreview(false)
            setPhotoScale(1)
            setPhotoPosition({ x: 0, y: 0 })
          }}
        >
          <div
            className="relative w-full max-w-5xl rounded-2xl border border-slate-700 bg-[#0b172b] p-4 shadow-2xl"
            onClick={() => {
              setShowProfilePreview(false)
              setPhotoScale(1)
              setPhotoPosition({ x: 0, y: 0 })
            }}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-white">Foto Profil</h2>
                <p className="mt-1 text-xs text-slate-400">
                  {roleLabel} · Retail Management
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowProfilePreview(false)
                  setPhotoScale(1)
                  setPhotoPosition({ x: 0, y: 0 })
                }}
                className="rounded-lg px-3 py-1 text-xl text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                ×
              </button>
            </div>

            <div className="mb-3 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setPhotoScale((s) => Math.max(1, s - 0.25))}
                className="rounded-lg border border-slate-700 px-4 py-2 text-white transition hover:bg-slate-700"
              >
                −
              </button>

              <span className="min-w-16 text-center text-sm text-slate-300">
                {Math.round(photoScale * 100)}%
              </span>

              <button
                type="button"
                onClick={() => setPhotoScale((s) => Math.min(3, s + 0.25))}
                className="rounded-lg border border-slate-700 px-4 py-2 text-white transition hover:bg-slate-700"
              >
                +
              </button>

              <button
                type="button"
                onClick={() => {
                  setPhotoScale(1)
                  setPhotoPosition({ x: 0, y: 0 })
                }}
                className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 transition hover:bg-slate-700"
              >
                Reset
              </button>
            </div>
            <div
              className="mx-auto flex aspect-square w-full max-w-[min(65vh,600px)] touch-none cursor-grab items-center justify-center overflow-hidden rounded-2xl border border-slate-700 bg-black/40 p-5 active:cursor-grabbing"
              style={{
                transform: `translate(${photoPosition.x}px, ${photoPosition.y}px)`,
                transition: photoDrag ? 'none' : 'transform 150ms ease',
              }}
              onPointerDown={(e) => {
                setPhotoDrag({
                  startX: e.clientX,
                  startY: e.clientY,
                  originX: photoPosition.x,
                  originY: photoPosition.y,
                })
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onPointerMove={(e) => {
                if (!photoDrag) return

                setPhotoPosition({
                  x: photoDrag.originX + e.clientX - photoDrag.startX,
                  y: photoDrag.originY + e.clientY - photoDrag.startY,
                })
              }}
              onPointerUp={() => setPhotoDrag(null)}
              onPointerCancel={() => setPhotoDrag(null)}
            >
              <img
                src={profilePhoto}
                alt="Preview foto profil"
                draggable={false}
                style={{
                  transform: `scale(${photoScale})`,
                  transition: 'transform 150ms ease',
                }}
                className="pointer-events-none max-h-full max-w-full select-none object-contain"
              />
            </div>

            <p className="mt-3 text-center text-xs text-slate-500">
                  Geser kanvas untuk menyesuaikan posisi. Gunakan tombol + dan − untuk zoom. Klik di luar foto untuk menutup.
            </p>
          </div>
        </div>
      )}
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

          {/* Halaman Kasir / Penjualan */}
          {activeMenu === 'Penjualan' && (
            <section className="space-y-5">
              {/* Header */}
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Transaksi Kasir
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Pilih produk dan susun keranjang belanja.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-700 bg-[#101e32] px-4 py-3">
                  <p className="text-xs text-slate-400">Total Belanja</p>
                  <p className="mt-1 text-xl font-bold text-emerald-400">
                    {formatRupiah(saleTotal)}
                  </p>
                </div>
              </div>

              {/* Pesan status */}
              {saleError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {saleError}
                </div>
              )}

              {saleMessage && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                  {saleMessage}
                </div>
              )}

              {/* Daftar produk */}
              <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4 sm:p-5">
                <div className="mb-4">
                  <h3 className="font-semibold text-white">
                    Pilih Produk
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Hanya produk aktif yang ditampilkan.
                  </p>
                </div>

                <input
                  type="text"
                  value={saleSearch}
                  onChange={(event) => setSaleSearch(event.target.value)}
                  placeholder="Cari kode atau nama produk..."
                  className="mb-4 w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
                />

                {saleProducts.filter((product) =>
                  `${product.name} ${product.code}`
                    .toLowerCase()
                    .includes(saleSearch.toLowerCase())
                ).length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-400">
                    {saleProducts.length === 0
                      ? 'Belum ada produk aktif atau produk gagal dimuat.'
                      : 'Produk tidak ditemukan.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {saleProducts
                      .filter((product) =>
                        `${product.name} ${product.code}`
                          .toLowerCase()
                          .includes(saleSearch.toLowerCase())
                      )
                      .map((product) => (
                        <div
                          key={product.id}
                          className="rounded-xl border border-slate-700 bg-[#081426] p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h4 className="font-medium text-white">
                                {product.name}
                              </h4>
                              <p className="mt-1 text-xs text-slate-400">
                                {product.code}
                              </p>
                            </div>

                            <span
                              className={`shrink-0 rounded-lg px-2 py-1 text-xs ${
                                Number(product.stock) > 0
                                  ? 'bg-emerald-500/10 text-emerald-400'
                                  : 'bg-red-500/10 text-red-400'
                              }`}
                            >
                              Stok {product.stock}
                            </span>
                          </div>

                          <p className="mt-4 text-lg font-bold text-indigo-300">
                            {formatRupiah(Number(product.selling_price))}
                          </p>

                          <button
                            type="button"
                            disabled={Number(product.stock) < 1}
                            onClick={() => addSaleItem(product)}
                            className="mt-4 w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {Number(product.stock) < 1
                              ? 'Stok Habis'
                              : '+ Tambah ke Keranjang'}
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Keranjang */}
              <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4 sm:p-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-white">
                      Keranjang Belanja
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {saleCart.length} jenis produk
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSaleCart([])
                      setSaleError('')
                      setSaleMessage('')
                    }}
                    disabled={saleCart.length === 0}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                  >
                    Kosongkan
                  </button>
                </div>

                {saleCart.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-400">
                    Keranjang masih kosong. Tambahkan produk terlebih dahulu.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-700 text-xs text-slate-400">
                          <th className="px-3 py-3">Produk</th>
                          <th className="px-3 py-3">Harga</th>
                          <th className="px-3 py-3">Jumlah</th>
                          <th className="px-3 py-3">Subtotal</th>
                          <th className="px-3 py-3">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {saleCart.map((item) => (
                          <tr
                            key={item.id}
                            className="border-b border-slate-800 text-slate-200"
                          >
                            <td className="px-3 py-4">
                              <p className="font-medium">{item.name}</p>
                              <p className="mt-1 text-xs text-slate-400">
                                {item.code}
                              </p>
                            </td>
                            <td className="px-3 py-4">
                              {formatRupiah(item.price)}
                            </td>
                            <td className="px-3 py-4">
                              <input
                                type="number"
                                min="1"
                                max={item.stock}
                                step="1"
                                value={item.quantity}
                                onChange={(event) =>
                                  updateSaleQuantity(
                                    item.id,
                                    event.target.value
                                  )
                                }
                                className="w-20 rounded-lg border border-slate-700 bg-[#081426] px-2 py-2 text-white outline-none focus:border-indigo-500"
                              />
                            </td>
                            <td className="px-3 py-4 font-semibold">
                              {formatRupiah(item.price * item.quantity)}
                            </td>
                            <td className="px-3 py-4">
                              <button
                                type="button"
                                onClick={() => removeSaleItem(item.id)}
                                className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-300 hover:bg-red-500/10"
                              >
                                Hapus
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Pembayaran sementara: belum menyimpan transaksi */}
              <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4 sm:p-5">
                <h3 className="font-semibold text-white">
                  Ringkasan Pembayaran
                </h3>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-xl bg-[#081426] p-4">
                    <p className="text-xs text-slate-400">Total Belanja</p>
                    <p className="mt-2 text-lg font-bold text-white">
                      {formatRupiah(saleTotal)}
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-slate-300">
                      Uang Dibayar (Rp)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={salePaidAmount}
                      onChange={(event) =>
                        setSalePaidAmount(event.target.value)
                      }
                      placeholder="Contoh: 50000"
                      className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-white outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="rounded-xl bg-[#081426] p-4">
                    <p className="text-xs text-slate-400">Kembalian</p>
                    <p className="mt-2 text-lg font-bold text-emerald-400">
                      {formatRupiah(saleChange)}
                    </p>
                    {salePaymentShortfall > 0 && (
                      <p className="mt-2 text-xs text-red-400">
                        Kurang {formatRupiah(salePaymentShortfall)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <label className="mb-2 block text-sm text-slate-300">
                    Catatan (opsional)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={1000}
                    value={saleNotes}
                    onChange={(event) => setSaleNotes(event.target.value)}
                    placeholder="Catatan transaksi..."
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
                  <button
                    type="button"
                    onClick={submitSale}
                    disabled={
                      saleLoading ||
                      saleCart.length === 0 ||
                      salePaid < saleTotal
                    }
                    className="mt-4 w-full rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {saleLoading
                      ? 'Menyimpan Transaksi...'
                      : 'Simpan Transaksi'}
                  </button>

                  <p className="mt-3 text-xs text-slate-400">
                    Transaksi yang berhasil disimpan akan mengurangi stok produk
                    dan mencatat pergerakan stok keluar secara otomatis.
                  </p>
              </div>
            </section>
          )}

          {/* Halaman Riwayat Penjualan */}
          {activeMenu === 'Riwayat Penjualan' && (
            <section className="space-y-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Riwayat Penjualan
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Daftar transaksi dan invoice yang tersimpan di database.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => refreshSales(salesPage)}
                  disabled={salesLoading}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800 disabled:opacity-50"
                >
                  {salesLoading ? 'Memuat...' : 'Muat Ulang'}
                </button>
              </div>

              {salesError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {salesError}
                </div>
              )}

              <div className="rounded-2xl border border-slate-800 bg-[#0d1b2e] p-4">
                <label className="mb-2 block text-sm text-slate-300">
                  Cari Nomor Invoice
                </label>
                <input
                  type="text"
                  value={salesSearch}
                  onChange={(event) => {
                    setSalesSearch(event.target.value)
                    setSalesPage(1)
                  }}
                  placeholder="Contoh: INV-20261028..."
                  className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1b2e]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left text-sm">
                    <thead className="bg-slate-800/70 text-slate-300">
                      <tr>
                        <th className="px-4 py-3">No.</th>
                        <th className="px-4 py-3">Nomor Invoice</th>
                        <th className="px-4 py-3">Tanggal</th>
                        <th className="px-4 py-3">Total</th>
                        <th className="px-4 py-3">Dibayar</th>
                        <th className="px-4 py-3">Kembalian</th>
                        <th className="px-4 py-3">Aksi</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-800 text-slate-200">
                      {salesLoading && !sales && (
                        <tr>
                          <td colSpan="7" className="px-4 py-8 text-center text-slate-400">
                            Memuat riwayat penjualan...
                          </td>
                        </tr>
                      )}

                      {!salesLoading && sales?.data?.length === 0 && (
                        <tr>
                          <td colSpan="7" className="px-4 py-8 text-center text-slate-400">
                            Belum ada transaksi penjualan.
                          </td>
                        </tr>
                      )}

                      {sales?.data?.map((sale, index) => (
                        <tr key={sale.id} className="hover:bg-slate-800/30">
                          <td className="px-4 py-3">
                            {(sales.current_page - 1) * sales.per_page + index + 1}
                          </td>
                          <td className="px-4 py-3 font-medium text-white">
                            {sale.invoice_number}
                          </td>
                          <td className="px-4 py-3">
                            {sale.created_at
                              ? new Date(sale.created_at).toLocaleString('id-ID')
                              : '-'}
                          </td>
                          <td className="px-4 py-3">
                            {formatRupiah(Number(sale.total_amount || 0))}
                          </td>
                          <td className="px-4 py-3">
                            {formatRupiah(Number(sale.paid_amount || 0))}
                          </td>
                          <td className="px-4 py-3">
                            {formatRupiah(Number(sale.change_amount || 0))}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => setSelectedSale(sale)}
                              className="rounded-lg border border-blue-500/30 px-3 py-2 text-xs text-blue-300 hover:bg-blue-500/10"
                            >
                              Detail
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col justify-between gap-3 border-t border-slate-800 px-4 py-4 sm:flex-row sm:items-center">
                  <p className="text-sm text-slate-400">
                    Total transaksi: {sales?.total ?? 0}
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!sales || sales.current_page <= 1 || salesLoading}
                      onClick={() => setSalesPage((page) => Math.max(1, page - 1))}
                      className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 disabled:opacity-40"
                    >
                      Sebelumnya
                    </button>

                    <span className="text-sm text-slate-400">
                      Halaman {sales?.current_page ?? 1} dari {sales?.last_page ?? 1}
                    </span>

                    <button
                      type="button"
                      disabled={
                        !sales ||
                        sales.current_page >= sales.last_page ||
                        salesLoading
                      }
                      onClick={() =>
                        setSalesPage((page) => Math.min(sales?.last_page ?? page, page + 1))
                      }
                      className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 disabled:opacity-40"
                    >
                      Berikutnya
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Modal Detail Invoice */}
          {selectedSale && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
              onClick={() => setSelectedSale(null)}
            >
              <div
                className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#0d1b2e] p-5 shadow-2xl sm:p-6"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      Detail Invoice
                    </h2>
                    <p className="mt-1 break-all text-sm text-blue-300">
                      {selectedSale.invoice_number}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedSale(null)}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
                  >
                    Tutup
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#081426] p-4">
                    <p className="text-xs text-slate-400">
                      Tanggal Transaksi
                    </p>
                    <p className="mt-1 text-sm text-white">
                      {selectedSale.sale_date
                        ? new Date(selectedSale.sale_date).toLocaleString('id-ID')
                        : selectedSale.created_at
                          ? new Date(selectedSale.created_at).toLocaleString('id-ID')
                          : '-'}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#081426] p-4">
                    <p className="text-xs text-slate-400">
                      Jumlah Jenis Produk
                    </p>
                    <p className="mt-1 text-sm text-white">
                      {selectedSale.items?.length ?? 0} jenis produk
                    </p>
                  </div>
                </div>

                <h3 className="mt-6 mb-3 font-semibold text-white">
                  Rincian Produk
                </h3>

                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-slate-800 text-slate-300">
                      <tr>
                        <th className="px-3 py-3">Produk</th>
                        <th className="px-3 py-3">Kode</th>
                        <th className="px-3 py-3">Qty</th>
                        <th className="px-3 py-3">Harga</th>
                        <th className="px-3 py-3">Subtotal</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-800 text-slate-200">
                      {selectedSale.items?.map((item) => (
                        <tr key={item.id}>
                          <td className="px-3 py-3">
                            {item.product_name || '-'}
                          </td>
                          <td className="px-3 py-3">
                            {item.product_code || '-'}
                          </td>
                          <td className="px-3 py-3">
                            {item.quantity}
                          </td>
                          <td className="px-3 py-3">
                            {formatRupiah(Number(item.price || 0))}
                          </td>
                          <td className="px-3 py-3">
                            {formatRupiah(Number(item.subtotal || 0))}
                          </td>
                        </tr>
                      ))}

                      {(!selectedSale.items ||
                        selectedSale.items.length === 0) && (
                        <tr>
                          <td
                            colSpan="5"
                            className="px-3 py-6 text-center text-slate-400"
                          >
                            Tidak ada rincian produk pada transaksi ini.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="mt-5 space-y-3 rounded-xl border border-slate-800 bg-[#081426] p-4">
                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-slate-400">Total Belanja</span>
                    <span className="font-semibold text-white">
                      {formatRupiah(Number(selectedSale.total_amount || 0))}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-slate-400">Uang Dibayar</span>
                    <span className="text-white">
                      {formatRupiah(Number(selectedSale.paid_amount || 0))}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-slate-400">Kembalian</span>
                    <span className="text-emerald-300">
                      {formatRupiah(Number(selectedSale.change_amount || 0))}
                    </span>
                  </div>

                  <div className="border-t border-slate-700 pt-3">
                    <p className="text-xs text-slate-400">
                      Catatan Transaksi
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-white">
                      {selectedSale.notes || 'Tidak ada catatan.'}
                    </p>
                  </div>
                </div>

                  <div className="mt-5 flex flex-col gap-4 border-t border-slate-800 pt-5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="w-full sm:w-auto">
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Ukuran Kertas Thermal
                    </label>

                    <select
                      value={thermalWidth}
                      onChange={(event) => setThermalWidth(event.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500 sm:w-48"
                    >
                      <option value="58mm">Thermal 58 mm</option>
                      <option value="80mm">Thermal 80 mm</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => printInvoice('a4')}
                      className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                    >
                      Cetak A4
                    </button>

                    <button
                      type="button"
                      onClick={() => printInvoice('thermal')}
                      className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
                    >
                      Cetak Thermal
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedSale(null)}
                      className="rounded-xl bg-slate-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-600"
                    >
                      Tutup Detail
                    </button>
                  </div>
                </div>

                <div id="invoice-print" className="hidden">
                  <div className="invoice-header">
                    <h1>INVOICE PENJUALAN</h1>
                    <p>Retail Management System</p>
                    <hr />
                  </div>

                  <div className="invoice-info">
                    <p><strong>No. Invoice:</strong> {selectedSale.invoice_number}</p>
                    <p>
                      <strong>Tanggal:</strong>{" "}
                      {selectedSale.sale_date
                        ? new Date(selectedSale.sale_date).toLocaleString('id-ID')
                        : selectedSale.created_at
                          ? new Date(selectedSale.created_at).toLocaleString('id-ID')
                          : '-'}
                    </p>
                  </div>

                  <table className="invoice-table">
                    <thead>
                      <tr>
                        <th>Produk</th>
                        <th>Kode</th>
                        <th>Qty</th>
                        <th>Harga</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedSale.items?.map((item) => (
                        <tr key={item.id}>
                          <td>{item.product_name || '-'}</td>
                          <td>{item.product_code || '-'}</td>
                          <td>{item.quantity}</td>
                          <td>{formatRupiah(Number(item.price || 0))}</td>
                          <td>{formatRupiah(Number(item.subtotal || 0))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="invoice-summary">
                    <p>Total Belanja: {formatRupiah(Number(selectedSale.total_amount || 0))}</p>
                    <p>Uang Dibayar: {formatRupiah(Number(selectedSale.paid_amount || 0))}</p>
                    <p>Kembalian: {formatRupiah(Number(selectedSale.change_amount || 0))}</p>
                  </div>

                  <p className="invoice-notes">
                    Catatan: {selectedSale.notes || 'Tidak ada catatan.'}
                  </p>

                  <div className="invoice-footer">
                    <p>Terima kasih telah berbelanja.</p>
                  </div>
                </div>

                <div id="thermal-print" className="hidden">
                  <div className="thermal-header">
                    <h2>RETAIL MANAGEMENT SYSTEM</h2>
                    <p>STRUK PENJUALAN</p>
                  </div>

                  <div className="thermal-info">
                    <p>No: {selectedSale.invoice_number}</p>
                    <p>
                      Tanggal:{' '}
                      {selectedSale.sale_date
                        ? new Date(selectedSale.sale_date).toLocaleString('id-ID')
                        : selectedSale.created_at
                          ? new Date(selectedSale.created_at).toLocaleString('id-ID')
                          : '-'}
                    </p>
                  </div>

                  <div className="thermal-divider" />

                  <div className="thermal-items">
                    {selectedSale.items?.map((item) => (
                      <div className="thermal-item" key={item.id}>
                        <p className="thermal-product-name">
                          {item.product_name || '-'}
                        </p>
                        <p>{item.product_code || '-'}</p>
                        <div className="thermal-item-detail">
                          <span>
                            {item.quantity} x {formatRupiah(Number(item.price || 0))}
                          </span>
                          <strong>
                            {formatRupiah(Number(item.subtotal || 0))}
                          </strong>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="thermal-divider" />

                  <div className="thermal-summary">
                    <div>
                      <span>Total</span>
                      <strong>
                        {formatRupiah(Number(selectedSale.total_amount || 0))}
                      </strong>
                    </div>
                    <div>
                      <span>Bayar</span>
                      <strong>
                        {formatRupiah(Number(selectedSale.paid_amount || 0))}
                      </strong>
                    </div>
                    <div>
                      <span>Kembali</span>
                      <strong>
                        {formatRupiah(Number(selectedSale.change_amount || 0))}
                      </strong>
                    </div>
                  </div>

                  {selectedSale.notes && (
                    <div className="thermal-notes">
                      <p>Catatan:</p>
                      <p>{selectedSale.notes}</p>
                    </div>
                  )}

                  <div className="thermal-footer">
                    <p>Terima kasih telah berbelanja</p>
                    <p>Selamat datang kembali</p>
                  </div>
                </div>

              </div>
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

          {/* Halaman Pembelian */}
          {activeMenu === 'Pembelian' && (
            <section className="space-y-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-white">Transaksi Pembelian</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Catat pembelian barang dari supplier dan perbarui stok toko.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowPurchaseForm((current) => !current)
                    setPurchaseError('')
                    setPurchaseMessage('')
                  }}
                  className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
                >
                  {showPurchaseForm ? 'Tutup Form' : '+ Transaksi Pembelian'}
                </button>
              </div>

              {purchaseMessage && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                  {purchaseMessage}
                </div>
              )}

              {purchaseError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {purchaseError}
                </div>
              )}

              {showPurchaseForm && (
                <div className="space-y-5 rounded-2xl border border-slate-700/70 bg-[#101e32] p-4 sm:p-5">
                  <div>
                    <h3 className="font-semibold text-white">Form Pembelian Barang</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Lengkapi informasi supplier dan produk yang dibeli.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm text-slate-300">
                        Supplier *
                      </label>
                      <select
                        value={purchaseSupplierId}
                        onChange={(event) => setPurchaseSupplierId(event.target.value)}
                        required
                        className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                      >
                        <option value="">Pilih Supplier</option>
                        {(suppliers ?? []).filter((supplier) => supplier.is_active).map((supplier) => (
                          <option key={supplier.id} value={supplier.id}>
                            {supplier.code} - {supplier.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-slate-300">
                        Tanggal Pembelian *
                      </label>
                      <input
                        type="datetime-local"
                        value={purchaseDate}
                        onChange={(event) => setPurchaseDate(event.target.value)}
                        required
                        className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-700 bg-[#0b192c] p-4">
                    <h4 className="mb-4 text-sm font-semibold text-white">
                      Tambahkan Produk
                    </h4>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-sm text-slate-300">
                          Produk *
                        </label>
                        <select
                          value={purchaseProductId}
                          onChange={(event) => {
                            const productId = event.target.value
                            setPurchaseProductId(productId)

                            const selectedProduct = (products ?? []).find(
                              (product) => product.id === Number(productId)
                            )

                            setPurchasePrice(
                              selectedProduct
                                ? String(selectedProduct.purchase_price ?? '')
                                : ''
                            )
                          }}
                          className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                        >
                          <option value="">Pilih Produk</option>
                          {(products ?? []).filter((product) => product.is_active).map((product) => (
                            <option key={product.id} value={product.id}>
                              {product.code} - {product.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm text-slate-300">
                          Jumlah *
                        </label>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={purchaseQuantity}
                          onChange={(event) => setPurchaseQuantity(event.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm text-slate-300">
                          Harga Beli *
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={purchasePrice}
                          onChange={(event) => setPurchasePrice(event.target.value)}
                          placeholder="Contoh: 10000"
                          className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={addPurchaseItem}
                      className="mt-4 rounded-xl border border-blue-500/40 bg-blue-500/10 px-4 py-2.5 text-sm font-semibold text-blue-300 transition hover:bg-blue-500/20"
                    >
                      + Tambahkan ke Keranjang
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-700">
                    <table className="w-full min-w-[700px] text-left text-sm">
                      <thead className="bg-[#0b192c] text-xs uppercase text-slate-400">
                        <tr>
                          <th className="px-4 py-3">Produk</th>
                          <th className="px-4 py-3">Jumlah</th>
                          <th className="px-4 py-3">Harga Beli</th>
                          <th className="px-4 py-3">Subtotal</th>
                          <th className="px-4 py-3">Aksi</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-800">
                        {purchaseCart.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                              Belum ada produk dalam keranjang pembelian.
                            </td>
                          </tr>
                        ) : (
                          purchaseCart.map((item) => (
                            <tr key={item.id}>
                              <td className="px-4 py-4">
                                <p className="font-medium text-white">{item.name}</p>
                                <p className="mt-1 text-xs text-slate-400">{item.code}</p>
                              </td>

                              <td className="px-4 py-4">
                                <input
                                  type="number"
                                  min="1"
                                  step="1"
                                  value={item.quantity}
                                  onChange={(event) =>
                                    updatePurchaseQuantity(item.id, event.target.value)
                                  }
                                  className="w-20 rounded-lg border border-slate-700 bg-[#081426] px-2 py-2 text-white outline-none focus:border-blue-500"
                                />
                              </td>

                              <td className="px-4 py-4">
                                <input
                                  type="number"
                                  min="0"
                                  step="1"
                                  value={item.price}
                                  onChange={(event) =>
                                    updatePurchasePrice(item.id, event.target.value)
                                  }
                                  className="w-32 rounded-lg border border-slate-700 bg-[#081426] px-2 py-2 text-white outline-none focus:border-blue-500"
                                />
                              </td>

                              <td className="whitespace-nowrap px-4 py-4 font-medium text-white">
                                {formatRupiah(item.quantity * item.price)}
                              </td>

                              <td className="px-4 py-4">
                                <button
                                  type="button"
                                  onClick={() => removePurchaseItem(item.id)}
                                  className="rounded-lg bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20"
                                >
                                  Hapus
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm text-slate-300">
                        Catatan Pembelian
                      </label>
                      <textarea
                        rows={3}
                        value={purchaseNotes}
                        onChange={(event) => setPurchaseNotes(event.target.value)}
                        placeholder="Tambahkan catatan jika diperlukan..."
                        className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-slate-700 bg-[#0b192c] p-4">
                      <div>
                        <p className="text-sm text-slate-400">Total Pembelian</p>
                        <p className="mt-2 text-2xl font-bold text-white">
                          {formatRupiah(purchaseGrandTotal)}
                        </p>
                        <p className="mt-2 text-xs text-slate-400">
                          {purchaseCart.length} jenis produk dalam keranjang
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={submitPurchase}
                        disabled={savingPurchase || purchaseCart.length === 0 || !purchaseSupplierId}
                        className="mt-5 w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {savingPurchase ? 'Menyimpan...' : 'Simpan Transaksi Pembelian'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4 sm:p-5">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-white">Riwayat Pembelian</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {purchaseRecordTotal} transaksi tercatat
                    </p>
                  </div>

                  <input
                    type="search"
                    value={purchaseSearch}
                    onChange={(event) => {
                      setPurchaseSearch(event.target.value)
                      setPurchasePage(1)
                    }}
                    placeholder="Cari invoice atau supplier..."
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 sm:max-w-xs"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-700 text-xs uppercase text-slate-400">
                        <th className="px-3 py-3">Invoice</th>
                        <th className="px-3 py-3">Tanggal</th>
                        <th className="px-3 py-3">Supplier</th>
                        <th className="px-3 py-3">Jumlah Produk</th>
                        <th className="px-3 py-3">Total</th>
                        <th className="px-3 py-3">Aksi</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-800">
                      {purchaseLoading && (
                        <tr>
                          <td colSpan={6} className="px-3 py-8 text-center text-slate-400">
                            Memuat data pembelian...
                          </td>
                        </tr>
                      )}

                      {!purchaseLoading && (purchases ?? []).length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-3 py-8 text-center text-slate-400">
                            Belum ada transaksi pembelian.
                          </td>
                        </tr>
                      )}

                      {!purchaseLoading && (purchases ?? []).map((purchase) => (
                        <tr key={purchase.id} className="transition hover:bg-white/[0.03]">
                          <td className="whitespace-nowrap px-3 py-4 font-medium text-blue-300">
                            {purchase.invoice_number}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-slate-300">
                            {purchase.purchase_date
                              ? new Date(purchase.purchase_date).toLocaleString('id-ID')
                              : '-'}
                          </td>
                          <td className="px-3 py-4 text-white">
                            {purchase.supplier?.name || '-'}
                          </td>
                          <td className="px-3 py-4 text-slate-300">
                            {purchase.items?.length ?? 0} jenis
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 font-medium text-white">
                            {formatRupiah(Number(purchase.total_amount || 0))}
                          </td>
                          <td className="px-3 py-4">
                            <button
                              type="button"
                              onClick={() => setSelectedPurchase(purchase)}
                              className="rounded-lg bg-blue-500/10 px-3 py-2 text-xs font-medium text-blue-300 hover:bg-blue-500/20"
                            >
                              Detail
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <p className="text-xs text-slate-400">
                    Halaman {purchasePage} dari {Math.max(1, Math.ceil(purchaseRecordTotal / purchasePerPage))}
                  </p>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={purchasePage <= 1 || purchaseLoading}
                      onClick={() => setPurchasePage((page) => page - 1)}
                      className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-white disabled:opacity-40"
                    >
                      Sebelumnya
                    </button>

                    <button
                      type="button"
                      disabled={
                        purchasePage >= Math.ceil(purchaseRecordTotal / purchasePerPage) ||
                        purchaseLoading
                      }
                      onClick={() => setPurchasePage((page) => page + 1)}
                      className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-white disabled:opacity-40"
                    >
                      Berikutnya
                    </button>
                  </div>
                </div>
              </div>

              {selectedPurchase && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                  <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#101e32] p-5 shadow-2xl">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold text-white">Detail Pembelian</h3>
                        <p className="mt-1 text-sm text-blue-300">
                          {selectedPurchase.invoice_number}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedPurchase(null)}
                        className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-white/5"
                      >
                        Tutup
                      </button>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-slate-400">Supplier</p>
                        <p className="mt-1 font-medium text-white">
                          {selectedPurchase.supplier?.name || '-'}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">Tanggal Pembelian</p>
                        <p className="mt-1 font-medium text-white">
                          {selectedPurchase.purchase_date
                            ? new Date(selectedPurchase.purchase_date).toLocaleString('id-ID')
                            : '-'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 overflow-x-auto">
                      <table className="w-full min-w-[550px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-700 text-xs uppercase text-slate-400">
                            <th className="px-3 py-3">Produk</th>
                            <th className="px-3 py-3">Jumlah</th>
                            <th className="px-3 py-3">Harga</th>
                            <th className="px-3 py-3">Subtotal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {(selectedPurchase.items ?? []).map((item) => (
                            <tr key={item.id}>
                              <td className="px-3 py-3 text-white">
                                {item.product_name}
                                <p className="mt-1 text-xs text-slate-400">{item.product_code}</p>
                              </td>
                              <td className="px-3 py-3 text-slate-300">{item.quantity}</td>
                              <td className="px-3 py-3 text-slate-300">
                                {formatRupiah(Number(item.price || 0))}
                              </td>
                              <td className="px-3 py-3 font-medium text-white">
                                {formatRupiah(Number(item.subtotal || 0))}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="mt-5 border-t border-slate-700 pt-4 text-right">
                      <p className="text-sm text-slate-400">Total Pembelian</p>
                      <p className="mt-1 text-2xl font-bold text-white">
                        {formatRupiah(Number(selectedPurchase.total_amount || 0))}
                      </p>
                    </div>

                    {selectedPurchase.notes && (
                      <div className="mt-4 rounded-xl bg-[#0b192c] p-4">
                        <p className="text-xs text-slate-400">Catatan</p>
                        <p className="mt-1 text-sm text-white">{selectedPurchase.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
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

          {/* Halaman Form Manajemen Stok */}
          {(activeMenu === 'Stok Masuk' ||
            activeMenu === 'Stok Keluar') && (
            <section className="space-y-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {activeMenu}
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {activeMenu === 'Stok Masuk'
                      ? 'Catat penambahan stok barang.'
                      : 'Catat pengeluaran stok barang.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openStockForm}
                  disabled={stockFormLoading}
                  className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
                >
                  {stockFormLoading ? 'Memuat...' : '+ Catat Transaksi'}
                </button>
              </div>

              {stockMessage && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                  {stockMessage}
                </div>
              )}

              {stockError && (
                <div className="whitespace-pre-line rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {stockError}
                </div>
              )}

              {showStockForm && (
                <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-5">
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <h3 className="font-semibold text-white">
                      Form {activeMenu}
                    </h3>

                    <button
                      type="button"
                      onClick={() => setShowStockForm(false)}
                      className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
                    >
                      Batal
                    </button>
                  </div>

                  <form onSubmit={handleSaveStock} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm text-slate-300">
                          Produk *
                        </label>

                        <select
                          required
                          value={stockForm.product_id}
                          onChange={(event) =>
                            setStockForm((form) => ({
                              ...form,
                              product_id: event.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                        >
                          <option value="">Pilih produk</option>
                          {stockProducts.map((product) => (
                            <option key={product.id} value={product.id}>
                              {product.code} - {product.name} (Stok: {product.stock})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm text-slate-300">
                          Jumlah *
                        </label>

                        <input
                          required
                          type="number"
                          min="1"
                          step="1"
                          value={stockForm.quantity}
                          onChange={(event) =>
                            setStockForm((form) => ({
                              ...form,
                              quantity: event.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                        />
                      </div>

                      {activeMenu === 'Stok Masuk' && (
                        <div>
                          <label className="mb-2 block text-sm text-slate-300">
                            Supplier (opsional)
                          </label>

                          <select
                            value={stockForm.supplier_id}
                            onChange={(event) =>
                              setStockForm((form) => ({
                                ...form,
                                supplier_id: event.target.value,
                              }))
                            }
                            className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                          >
                            <option value="">Tanpa supplier</option>
                            {stockSuppliers.map((supplier) => (
                              <option key={supplier.id} value={supplier.id}>
                                {supplier.code} - {supplier.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div>
                        <label className="mb-2 block text-sm text-slate-300">
                          Alasan *
                        </label>

                        <input
                          required
                          maxLength={150}
                          value={stockForm.reason}
                          onChange={(event) =>
                            setStockForm((form) => ({
                              ...form,
                              reason: event.target.value,
                            }))
                          }
                          placeholder={
                            activeMenu === 'Stok Masuk'
                              ? 'Contoh: Pembelian barang'
                              : 'Contoh: Barang rusak'
                          }
                          className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-sm text-slate-300">
                          Catatan (opsional)
                        </label>

                        <textarea
                          rows={3}
                          value={stockForm.notes}
                          onChange={(event) =>
                            setStockForm((form) => ({
                              ...form,
                              notes: event.target.value,
                            }))
                          }
                          placeholder="Tambahkan keterangan jika diperlukan..."
                          className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap justify-end gap-3 border-t border-slate-700 pt-4">
                      <button
                        type="button"
                        onClick={() => setShowStockForm(false)}
                        className="rounded-xl border border-slate-700 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800"
                      >
                        Batal
                      </button>

                      <button
                        type="submit"
                        disabled={savingStock || stockProducts.length === 0}
                        className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {savingStock ? 'Menyimpan...' : 'Simpan Transaksi'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </section>
          )}

          {/* Riwayat Pergerakan Stok */}
          {(activeMenu === 'Stok Masuk' ||
            activeMenu === 'Stok Keluar') && (
            <section className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4 sm:p-5">
              <div className="mb-4 flex flex-col gap-4">
                <div>
                  <h3 className="font-semibold text-white">
                    Riwayat {activeMenu}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {stockTotal} transaksi tercatat
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  <input
                    type="search"
                    value={stockSearch}
                    onChange={(event) => {
                      setStockSearch(event.target.value)
                      setStockPage(1)
                    }}
                    placeholder="Cari produk atau alasan..."
                    className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                  />

                  <div>
                    <label className="mb-1.5 block text-xs text-slate-400">
                      Dari Tanggal
                    </label>
                    <input
                      type="date"
                      value={stockDateFrom}
                      max={stockDateTo || undefined}
                      onChange={(event) => {
                        setStockDateFrom(event.target.value)
                        setStockPage(1)
                      }}
                      className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs text-slate-400">
                      Sampai Tanggal
                    </label>
                    <input
                      type="date"
                      value={stockDateTo}
                      min={stockDateFrom || undefined}
                      onChange={(event) => {
                        setStockDateTo(event.target.value)
                        setStockPage(1)
                      }}
                      className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setStockSearch('')
                      setStockDateFrom('')
                      setStockDateTo('')
                      setStockPage(1)
                    }}
                    className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
                  >
                    Reset Filter
                  </button>
                </div>
              </div>

              {stockLoading ? (
                <p className="py-8 text-center text-sm text-slate-400">
                  Memuat riwayat stok...
                </p>
              ) : stockMovements.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">
                  Belum ada riwayat {activeMenu.toLowerCase()}.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-700 text-xs uppercase text-slate-400">
                        <th className="px-3 py-3">Tanggal</th>
                        <th className="px-3 py-3">Produk</th>
                        <th className="px-3 py-3">Jenis</th>
                        <th className="px-3 py-3">Jumlah</th>
                        <th className="px-3 py-3">Stok Sebelum</th>
                        <th className="px-3 py-3">Stok Sesudah</th>
                        <th className="px-3 py-3">Alasan</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-800">
                      {stockMovements.map((movement) => (
                        <tr
                          key={movement.id}
                          className="transition hover:bg-white/[0.03]"
                        >
                          <td className="whitespace-nowrap px-3 py-4 text-slate-300">
                            {movement.created_at
                              ? new Date(movement.created_at).toLocaleString('id-ID')
                              : '-'}
                          </td>

                          <td className="px-3 py-4">
                            <p className="font-medium text-white">
                              {movement.product?.name || '-'}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {movement.product?.code || '-'}
                            </p>
                          </td>

                          <td className="px-3 py-4">
                            <span
                              className={
                                movement.movement_type === 'in'
                                  ? 'rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300'
                                  : 'rounded-full bg-orange-500/10 px-2.5 py-1 text-xs text-orange-300'
                              }
                            >
                              {movement.movement_type === 'in'
                                ? 'Stok Masuk'
                                : 'Stok Keluar'}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-3 py-4 font-semibold text-white">
                            {movement.quantity}
                          </td>

                          <td className="px-3 py-4 text-slate-300">
                            {movement.stock_before}
                          </td>

                          <td className="px-3 py-4 text-slate-300">
                            {movement.stock_after}
                          </td>

                          <td className="px-3 py-4 text-slate-300">
                            <p>{movement.reason || '-'}</p>
                            {movement.notes && (
                              <p className="mt-1 text-xs text-slate-500">
                                {movement.notes}
                              </p>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="mt-5 flex flex-col gap-3 border-t border-slate-700 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <span>Tampilkan</span>
                  <select
                    value={stockPerPage}
                    onChange={(event) => {
                      setStockPerPage(Number(event.target.value))
                      setStockPage(1)
                    }}
                    className="rounded-lg border border-slate-700 bg-[#081426] px-2 py-2 text-white"
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                  <span>data per halaman</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-400">
                    Halaman {stockPage} · Total {stockTotal} transaksi
                  </span>

                  <button
                    type="button"
                    disabled={stockLoading || stockPage <= 1}
                    onClick={() => setStockPage((page) => page - 1)}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>

                  <button
                    type="button"
                    disabled={
                      stockLoading ||
                      stockPage * stockPerPage >= stockTotal
                    }
                    onClick={() => setStockPage((page) => page + 1)}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            </section>
          )}

          {activeMenu === 'Laporan' && (
              <section className="space-y-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-xl font-bold text-white">Laporan Bisnis</h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Pantau penjualan, pembelian, keuntungan, dan pergerakan stok.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={refreshReport}
                    disabled={reportLoading}
                    className="rounded-xl border border-slate-700 bg-[#101e32] px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50"
                  >
                    {reportLoading ? 'Memuat...' : '↻ Perbarui Laporan'}
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4 sm:p-5">
                  <div className="mb-4">
                    <h3 className="font-semibold text-white">Filter Periode</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Pilih rentang tanggal untuk menyaring seluruh laporan.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto_auto] lg:items-end">
                    <div>
                      <label className="mb-2 block text-sm text-slate-300">
                        Dari tanggal
                      </label>
                      <input
                        type="date"
                        value={reportDateFrom}
                        max={reportDateTo || undefined}
                        onChange={(e) => setReportDateFrom(e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-[#0d1b30] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-slate-300">
                        Sampai tanggal
                      </label>
                      <input
                        type="date"
                        value={reportDateTo}
                        min={reportDateFrom || undefined}
                        onChange={(e) => setReportDateTo(e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-[#0d1b30] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setReportDateFrom('')
                        setReportDateTo('')
                      }}
                      className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
                    >
                      Reset Filter
                    </button>

                    <button
                      type="button"
                      onClick={refreshReport}
                      disabled={reportLoading}
                      className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                    >
                      Terapkan
                    </button>
                  </div>
                </div>

                {reportError && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                    {reportError}
                  </div>
                )}

                {reportLoading && !reportSummary ? (
                  <EmptyState
                    icon="↻"
                    title="Memuat laporan..."
                    description="Mengambil data dari server."
                  />
                ) : reportSummary && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      <StatCard
                        title="Total Penjualan"
                        value={formatRupiah(reportSummary.summary.total_sales)}
                        icon="↗"
                        color="blue"
                        note="Akumulasi transaksi penjualan"
                      />
                      <StatCard
                        title="Total Pembelian"
                        value={formatRupiah(reportSummary.summary.total_purchases)}
                        icon="↙"
                        color="orange"
                        note="Akumulasi transaksi pembelian"
                      />
                      <StatCard
                        title="Laba Kotor"
                        value={formatRupiah(reportSummary.summary.gross_profit)}
                        icon="◆"
                        color="green"
                        note="Berdasarkan harga modal tersimpan"
                      />
                      <StatCard
                        title="Transaksi Penjualan"
                        value={reportSummary.summary.total_sales_transactions}
                        icon="#"
                        color="purple"
                        note="Jumlah transaksi penjualan"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4">
                        <p className="text-xs text-slate-400">Transaksi Pembelian</p>
                        <p className="mt-2 text-2xl font-bold text-white">
                          {reportSummary.summary.total_purchase_transactions}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4">
                        <p className="text-xs text-slate-400">Total Stok Masuk</p>
                        <p className="mt-2 text-2xl font-bold text-emerald-400">
                          {reportSummary.summary.total_stock_in}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4">
                        <p className="text-xs text-slate-400">Total Stok Keluar</p>
                        <p className="mt-2 text-2xl font-bold text-orange-400">
                          {reportSummary.summary.total_stock_out}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4">
                        <p className="text-xs text-slate-400">Item Laba Belum Tersedia</p>
                        <p className="mt-2 text-2xl font-bold text-amber-400">
                          {reportSummary.summary.unavailable_profit_items}
                        </p>
                      </div>
                    </div>

                    {reportSummary.summary.unavailable_profit_items > 0 && (
                      <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-200">
                        Ada {reportSummary.summary.unavailable_profit_items} item
                        penjualan yang belum memiliki data harga modal historis.
                        Item tersebut tidak dihitung dalam laba kotor.
                      </div>
                    )}

                    <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4 sm:p-5">
                      <div className="mb-4">
                        <h3 className="font-semibold text-white">Riwayat Penjualan</h3>
                        <p className="mt-1 text-xs text-slate-400">
                          {reportSales?.total ?? 0} transaksi ditemukan.
                        </p>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left text-sm">
                          <thead className="border-b border-slate-700 text-xs text-slate-500">
                            <tr>
                              <th className="pb-3 pr-4 font-medium">Tanggal</th>
                              <th className="pb-3 pr-4 font-medium">Invoice</th>
                              <th className="pb-3 pr-4 text-right font-medium">Total</th>
                              <th className="pb-3 pr-4 text-right font-medium">Laba Kotor</th>
                              <th className="pb-3 text-right font-medium">Status Laba</th>
                            </tr>
                          </thead>
                          <tbody>
                            {reportSales?.data?.map((sale) => (
                              <tr key={sale.id} className="border-b border-slate-800 last:border-0">
                                <td className="py-4 pr-4 text-slate-300">
                                  {new Date(sale.sale_date).toLocaleDateString('id-ID')}
                                </td>
                                <td className="py-4 pr-4 font-medium text-white">
                                  {sale.invoice_number}
                                </td>
                                <td className="py-4 pr-4 text-right text-slate-300">
                                  {formatRupiah(sale.total_amount)}
                                </td>
                                <td className="py-4 pr-4 text-right font-medium text-emerald-400">
                                  {formatRupiah(sale.gross_profit)}
                                </td>
                                <td className="py-4 text-right">
                                  {Number(sale.unavailable_profit_items) > 0 ? (
                                    <span className="rounded-full bg-amber-400/10 px-2 py-1 text-xs text-amber-300">
                                      Belum lengkap
                                    </span>
                                  ) : (
                                    <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-xs text-emerald-300">
                                      Valid
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                            {(!reportSales?.data || reportSales.data.length === 0) && (
                              <tr>
                                <td colSpan="5" className="py-8 text-center text-slate-400">
                                  Belum ada transaksi penjualan.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-3 border-t border-slate-700 pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-slate-400">
                          Menampilkan {reportSales?.from ?? 0}–{reportSales?.to ?? 0} dari {reportSales?.total ?? 0} transaksi
                        </p>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setReportSalesPage((page) => page - 1)}
                            disabled={!reportSales || reportSales.current_page <= 1 || reportLoading}
                            className="rounded-lg border border-slate-600 px-3 py-2 text-xs text-slate-300 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Sebelumnya
                          </button>

                          <span className="text-xs text-slate-400">
                            Halaman {reportSales?.current_page ?? 1} dari {reportSales?.last_page ?? 1}
                          </span>

                          <button
                            type="button"
                            onClick={() => setReportSalesPage((page) => page + 1)}
                            disabled={!reportSales || reportSales.current_page >= reportSales.last_page || reportLoading}
                            className="rounded-lg border border-slate-600 px-3 py-2 text-xs text-slate-300 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Berikutnya
                          </button>
                        </div>
                      </div>

                    <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4 sm:p-5">
                      <div className="mb-4">
                        <h3 className="font-semibold text-white">Riwayat Pembelian</h3>
                        <p className="mt-1 text-xs text-slate-400">
                          {reportPurchases?.total ?? 0} transaksi ditemukan.
                        </p>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[680px] text-left text-sm">
                          <thead className="border-b border-slate-700 text-xs text-slate-500">
                            <tr>
                              <th className="pb-3 pr-4 font-medium">Tanggal</th>
                              <th className="pb-3 pr-4 font-medium">Invoice</th>
                              <th className="pb-3 pr-4 font-medium">Supplier</th>
                              <th className="pb-3 text-right font-medium">Total Pembelian</th>
                            </tr>
                          </thead>
                          <tbody>
                            {reportPurchases?.data?.map((purchase) => (
                              <tr key={purchase.id} className="border-b border-slate-800 last:border-0">
                                <td className="py-4 pr-4 text-slate-300">
                                  {new Date(purchase.purchase_date).toLocaleDateString('id-ID')}
                                </td>
                                <td className="py-4 pr-4 font-medium text-white">
                                  {purchase.invoice_number}
                                </td>
                                <td className="py-4 pr-4 text-slate-300">
                                  {purchase.supplier?.name || '-'}
                                </td>
                                <td className="py-4 text-right font-medium text-white">
                                  {formatRupiah(purchase.total_amount)}
                                </td>
                              </tr>
                            ))}
                            {(!reportPurchases?.data || reportPurchases.data.length === 0) && (
                              <tr>
                                <td colSpan="4" className="py-8 text-center text-slate-400">
                                  Belum ada transaksi pembelian.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                      <div className="mt-4 flex flex-col gap-3 border-t border-slate-700 pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-slate-400">
                          Menampilkan {reportPurchases?.from ?? 0}–{reportPurchases?.to ?? 0} dari {reportPurchases?.total ?? 0} transaksi
                        </p>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setReportPurchasesPage((page) => page - 1)}
                            disabled={!reportPurchases || reportPurchases.current_page <= 1 || reportLoading}
                            className="rounded-lg border border-slate-600 px-3 py-2 text-xs text-slate-300 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Sebelumnya
                          </button>

                          <span className="text-xs text-slate-400">
                            Halaman {reportPurchases?.current_page ?? 1} dari {reportPurchases?.last_page ?? 1}
                          </span>

                          <button
                            type="button"
                            onClick={() => setReportPurchasesPage((page) => page + 1)}
                            disabled={!reportPurchases || reportPurchases.current_page >= reportPurchases.last_page || reportLoading}
                            className="rounded-lg border border-slate-600 px-3 py-2 text-xs text-slate-300 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Berikutnya
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {!reportLoading && !reportSummary && !reportError && (
                  <EmptyState
                    icon="▤"
                    title="Belum ada data laporan"
                    description="Data laporan akan muncul setelah berhasil dimuat."
                  />
                )}
              </section>
            )}

                    {activeMenu === 'Pengaturan' && (
          <section className="space-y-6">
            {/* Header Pengaturan */}
            <div>
              <p className="text-sm font-medium text-blue-400">
                PENGATURAN APLIKASI
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white">
                Pengaturan
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Kelola informasi akun dan preferensi aplikasi.
              </p>
            </div>

            {/* Navigasi dan Konten */}
            <div className="grid gap-6 lg:grid-cols-4">

              {/* Menu Pengaturan */}
              <div className="space-y-2 rounded-2xl border border-slate-700/70 bg-[#101e32] p-4">
                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Preferensi
                </p>

                <button
                  type="button"
                  onClick={() => setActiveSettingsSection('Data Diri')}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                    activeSettingsSection === 'Data Diri'
                      ? 'border border-blue-500/30 bg-blue-500/10 text-blue-400'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span>👤</span>
                  Data Diri
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSettingsSection('Keamanan')}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                    activeSettingsSection === 'Keamanan'
                      ? 'border border-blue-500/30 bg-blue-500/10 text-blue-400'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span>🔒</span>
                  Keamanan
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSettingsSection('Tampilan')}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                    activeSettingsSection === 'Tampilan'
                      ? 'border border-blue-500/30 bg-blue-500/10 text-blue-400'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span>🎨</span>
                  Tampilan
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSettingsSection('Notifikasi')}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                    activeSettingsSection === 'Notifikasi'
                      ? 'border border-blue-500/30 bg-blue-500/10 text-blue-400'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span>🔔</span>
                  Notifikasi
                </button>

                {currentUser?.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => setActiveSettingsSection('Informasi Toko')}
                      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                        activeSettingsSection === 'Informasi Toko'
                          ? 'border border-blue-500/30 bg-blue-500/10 text-blue-400'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <span>🏪</span>
                      Informasi Toko
                    </button>
                  )}

                  {currentUser?.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => setActiveSettingsSection('Manajemen Pengguna')}
                      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm
                        font-medium transition ${
                          activeSettingsSection === 'Manajemen Pengguna'
                            ? 'border border-blue-500/30 bg-blue-500/10 text-blue-400'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                        }`}
                    >
                      <span>👥</span>
                      Manajemen Pengguna
                    </button>
                  )}

              </div>

              {activeSettingsSection === 'Data Diri' && (
                <>

              {/* Form Data Diri */}
              <div className="lg:col-span-3">
                <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-5 sm:p-7">

                  <div className="mb-6 border-b border-slate-700 pb-5">
                    <h3 className="text-lg font-semibold text-white">
                      Informasi Pribadi
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Perbarui nama dan alamat email akun Anda.
                    </p>
                  </div>

                  {/* Foto Profil */}
                  <div className="mb-8 flex items-center gap-4">
                    {profilePhoto ? (
                      <img
                        src={profilePhoto}
                        alt="Foto profil"
                        className="h-20 w-20 rounded-2xl border border-slate-600 object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-700 text-3xl text-white">
                        {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                    )}

                    <div>
                      <p className="font-medium text-white">
                        Foto Profil
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Foto profil dapat diubah melalui menu profil.
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleProfileUpdate}
                    className="space-y-5"
                  >
                    {/* Nama */}
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-300">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        value={profileForm.name}
                        onChange={(event) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            name: event.target.value,
                          }))
                        }
                        required
                        maxLength={255}
                        placeholder="Masukkan nama lengkap"
                        className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-300">
                        Alamat Email
                      </label>
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={(event) =>
                          setProfileForm((prev) => ({
                            ...prev,
                            email: event.target.value,
                          }))
                        }
                        required
                        maxLength={255}
                        placeholder="nama@email.com"
                        className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
                      />
                    </div>

                    {/* Pesan Berhasil */}
                    {profileMessage && (
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
                        {profileMessage}
                      </div>
                    )}

                    {/* Pesan Error */}
                    {profileError && (
                      <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                        {profileError}
                      </div>
                    )}

                    {/* Tombol Simpan */}
                    <div className="flex justify-end border-t border-slate-700 pt-5">
                      <button
                        type="submit"
                        disabled={profileSaving}
                        className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {profileSaving
                          ? 'Menyimpan...'
                          : 'Simpan Perubahan'}
                      </button>
                    </div>
                    </form>
                </div>
              </div>
                </>
              )}


              {activeSettingsSection === 'Keamanan' && (
                <div className="lg:col-span-3">
                  <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-5 sm:p-7">

                    {/* Header Keamanan */}
                    <div className="mb-6 border-b border-slate-700 pb-5">
                      <h3 className="text-lg font-semibold text-white">
                        Keamanan Akun
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        Perbarui password untuk menjaga keamanan akun Anda.
                      </p>
                    </div>

                    <form
                      onSubmit={handlePasswordUpdate}
                      className="space-y-5"
                    >
                      {/* Password Lama */}
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-300">
                          Password Lama
                        </label>
                        <input
                          type="password"
                          value={passwordForm.current_password}
                          onChange={(event) =>
                            setPasswordForm((prev) => ({
                              ...prev,
                              current_password: event.target.value,
                            }))
                          }
                          required
                          autoComplete="current-password"
                          placeholder="Masukkan password lama"
                          className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
                        />
                      </div>

                      {/* Password Baru */}
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-300">
                          Password Baru
                        </label>
                        <input
                          type="password"
                          value={passwordForm.password}
                          onChange={(event) =>
                            setPasswordForm((prev) => ({
                              ...prev,
                              password: event.target.value,
                            }))
                          }
                          required
                          minLength={8}
                          autoComplete="new-password"
                          placeholder="Minimal 8 karakter"
                          className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
                        />
                      </div>

                      {/* Konfirmasi Password */}
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-300">
                          Konfirmasi Password Baru
                        </label>
                        <input
                          type="password"
                          value={passwordForm.password_confirmation}
                          onChange={(event) =>
                            setPasswordForm((prev) => ({
                              ...prev,
                              password_confirmation: event.target.value,
                            }))
                          }
                          required
                          minLength={8}
                          autoComplete="new-password"
                          placeholder="Ulangi password baru"
                          className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
                        />
                      </div>

                      {/* Informasi */}
                      <p className="text-xs text-slate-400">
                        Password baru harus memiliki minimal 8 karakter.
                        Setelah berhasil, Anda tetap login di aplikasi.
                      </p>

                      {/* Pesan Berhasil */}
                      {passwordMessage && (
                        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
                          {passwordMessage}
                        </div>
                      )}

                      {/* Pesan Error */}
                      {passwordError && (
                        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                          {passwordError}
                        </div>
                      )}

                      {/* Tombol Simpan */}
                      <div className="flex justify-end border-t border-slate-700 pt-5">
                        <button
                          type="submit"
                          disabled={passwordSaving}
                          className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {passwordSaving
                            ? 'Memperbarui...'
                            : 'Ubah Password'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {activeSettingsSection === 'Tampilan' && (
                <div className="lg:col-span-3">
                  <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-5 sm:p-7">
                    <div className="mb-6 border-b border-slate-700 pb-5">
                      <h3 className="text-lg font-semibold text-white">
                        Pengaturan Tampilan
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        Pilih tema yang nyaman digunakan saat mengelola toko.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => setTheme('dark')}
                        className={`rounded-xl border p-5 text-left transition ${
                          theme === 'dark'
                            ? 'border-blue-500 bg-blue-500/10'
                            : 'border-slate-700 hover:border-slate-500'
                        }`}
                      >
                        <div className="mb-4 flex h-24 items-center justify-center rounded-lg border border-slate-700 bg-[#081426]">
                          <span className="text-4xl">🌙</span>
                        </div>
                        <p className="font-semibold text-white">Tema Gelap</p>
                        <p className="mt-1 text-sm text-slate-400">
                          Tampilan gelap untuk penggunaan yang nyaman.
                        </p>
                        {theme === 'dark' && (
                          <p className="mt-3 text-xs font-semibold text-blue-400">
                            ✓ Sedang digunakan
                          </p>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setTheme('light')}
                        className={`rounded-xl border p-5 text-left transition ${
                          theme === 'light'
                            ? 'border-blue-500 bg-blue-500/10'
                            : 'border-slate-700 hover:border-slate-500'
                        }`}
                      >
                        <div className="mb-4 flex h-24 items-center justify-center rounded-lg border border-slate-300 bg-white">
                          <span className="text-4xl">☀️</span>
                        </div>
                        <p className="font-semibold text-white">Tema Terang</p>
                        <p className="mt-1 text-sm text-slate-400">
                          Tampilan terang dengan latar yang lebih cerah.
                        </p>
                        {theme === 'light' && (
                          <p className="mt-3 text-xs font-semibold text-blue-400">
                            ✓ Sedang digunakan
                          </p>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeSettingsSection === 'Notifikasi' && (
                <div className="lg:col-span-3">
                  <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-5 sm:p-7">
                    <div className="mb-6 border-b border-slate-700 pb-5">
                      <h3 className="text-lg font-semibold text-white">
                        Pengaturan Notifikasi
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        Atur jenis pemberitahuan yang ingin ditampilkan dalam aplikasi.
                      </p>
                    </div>

                    <div className="space-y-4">
                      {[
                        {
                          key: 'lowStock',
                          icon: '📦',
                          title: 'Stok Menipis',
                          description: 'Pemberitahuan ketika stok produk mencapai batas minimum.',
                        },
                        {
                          key: 'sales',
                          icon: '🛒',
                          title: 'Transaksi Penjualan',
                          description: 'Pemberitahuan ketika transaksi penjualan berhasil dilakukan.',
                        },
                        {
                          key: 'purchases',
                          icon: '📥',
                          title: 'Transaksi Pembelian',
                          description: 'Pemberitahuan ketika transaksi pembelian berhasil dicatat.',
                        },
                      ].map((item) => (
                        <div
                          key={item.key}
                          className="flex items-center justify-between gap-4 rounded-xl border border-slate-700/70 bg-slate-800/40 p-4"
                        >
                          <div className="flex items-start gap-3">
                            <span className="text-2xl">{item.icon}</span>
                            <div>
                              <p className="font-medium text-white">{item.title}</p>
                              <p className="mt-1 text-sm text-slate-400">
                                {item.description}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={notificationSettings[item.key]}
                            onClick={() =>
                              setNotificationSettings((prev) => ({
                                ...prev,
                                [item.key]: !prev[item.key],
                              }))
                            }
                            className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                              notificationSettings[item.key]
                                ? 'bg-blue-500'
                                : 'bg-slate-600'
                            }`}
                          >
                            <span
                              className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
                                notificationSettings[item.key]
                                  ? 'left-6'
                                  : 'left-1'
                              }`}
                            />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                      <p className="text-sm text-blue-400">
                        <span className="mr-2">ℹ️</span>
                        Preferensi notifikasi disimpan otomatis pada browser ini.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeSettingsSection === 'Informasi Toko' && currentUser?.role === 'admin' && (
                <div className="lg:col-span-3">
                  <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-5 sm:p-7">
                    <div className="mb-6 border-b border-slate-700 pb-5">
                      <h3 className="text-lg font-semibold text-white">
                        Informasi Toko
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        Kelola identitas dan informasi utama toko Anda.
                      </p>
                    </div>

                    {storeLoading ? (
                      <p className="text-sm text-slate-400">
                        Memuat informasi toko...
                      </p>
                    ) : (
                      <form
                        onSubmit={handleStoreSettingsUpdate}
                        className="space-y-5"
                      >
                        {storeError && (
                          <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
                            {storeError}
                          </p>
                        )}
                        <div>
                          <label className="mb-2 block text-sm font-medium text-slate-300">
                            Nama Toko
                          </label>
                          <input
                            type="text"
                            value={storeSettings.store_name}
                            onChange={(event) =>
                              setStoreSettings((prev) => ({
                                ...prev,
                                store_name: event.target.value,
                              }))
                            }
                            required
                            maxLength={255}
                            placeholder="Masukkan nama toko"
                            className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-slate-300">
                            Alamat Toko
                          </label>
                          <textarea
                            value={storeSettings.address}
                            onChange={(event) =>
                              setStoreSettings((prev) => ({
                                ...prev,
                                address: event.target.value,
                              }))
                            }
                            rows={3}
                            maxLength={2000}
                            placeholder="Masukkan alamat lengkap toko"
                            className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-sm font-medium text-slate-300">
                              Nomor Telepon
                            </label>
                            <input
                              type="tel"
                              value={storeSettings.phone}
                              onChange={(event) =>
                                setStoreSettings((prev) => ({
                                  ...prev,
                                  phone: event.target.value,
                                }))
                              }
                              maxLength={30}
                              placeholder="Contoh: 081234567890"
                              className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-medium text-slate-300">
                              Email Toko
                            </label>
                            <input
                              type="email"
                              value={storeSettings.email}
                              onChange={(event) =>
                                setStoreSettings((prev) => ({
                                  ...prev,
                                  email: event.target.value,
                                }))
                              }
                              maxLength={255}
                              placeholder="email@toko.com"
                              className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-slate-300">
                            Logo Toko
                          </label>

                          {storeSettings.logo && (
                            <div className="mb-4">
                              <img
                                src={`http://localhost:8000/storage/${storeSettings.logo}`}
                                alt="Logo toko"
                                className="h-24 w-24 rounded-xl border border-slate-700 bg-white object-contain p-2"
                              />
                            </div>
                          )}

                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(event) =>
                              setStoreLogoFile(event.target.files?.[0] || null)
                            }
                            className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-500 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white"
                          />

                          <p className="mt-2 text-xs text-slate-500">
                            Format JPG, PNG, atau WEBP. Maksimal 2 MB.
                          </p>
                        </div>
                          {storeMessage && (
                          <p className="rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-400">
                            {storeMessage}
                          </p>
                        )}

                        <div className="flex justify-end border-t border-slate-700 pt-5">
                          <button
                            type="submit"
                            disabled={storeSaving}
                            className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {storeSaving ? 'Menyimpan...' : 'Simpan Informasi Toko'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              )}

                            {activeSettingsSection === 'Manajemen Pengguna' &&
                currentUser?.role === 'admin' && (
                  <div className="lg:col-span-3">
                    <div className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-5 sm:p-7">
                      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 pb-5">
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Manajemen Pengguna
                          </h3>
                          <p className="mt-1 text-sm text-slate-400">
                            Kelola akun dan hak akses pengguna aplikasi.
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={ () => {
                            setUsersMessage('')
                            setUsersError('')
                            setEditingUserId(null)
                            setUserForm({
                              name: '',
                              email: '',
                              password: '',
                              password_confirmation: '',
                              role: 'kasir',
                            })
                            setShowUserForm((prev) => !prev)
                          }}
                            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
                          >
                            + Tambah Pengguna
                          </button>

                          <button
                            type="button"
                            onClick={loadUsers}
                            disabled={usersLoading}
                            className="rounded-xl border border-slate-600 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                          >
                            {usersLoading ? 'Memuat...' : '↻ Muat Ulang'}
                          </button>
                        </div>
                      </div>

                      {usersError && (
                        <p className="mb-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
                          {usersError}
                        </p>
                      )}
                      {showUserForm && (
                      <form
                        onSubmit={editingUserId ? handleUserUpdate : handleUserCreate}
                        className="mb-6 rounded-2xl border border-slate-700 bg-[#0b192d] p-5"
                      >
                        <h4 className="mb-5 text-base font-semibold text-white">
                          {editingUserId ? 'Edit Akun Pengguna' : 'Tambah Akun Pengguna'}
                        </h4>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-sm font-medium text-slate-300">
                              Nama Lengkap
                            </label>
                            <input
                              type="text"
                              value={userForm.name}
                              onChange={(event) =>
                                setUserForm((prev) => ({
                                  ...prev,
                                  name: event.target.value,
                                }))
                              }
                              required
                              maxLength={255}
                              placeholder="Masukkan nama lengkap"
                              className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-medium text-slate-300">
                              Email
                            </label>
                            <input
                              type="email"
                              value={userForm.email}
                              onChange={(event) =>
                                setUserForm((prev) => ({
                                  ...prev,
                                  email: event.target.value,
                                }))
                              }
                              required
                              maxLength={255}
                              placeholder="email@contoh.com"
                              className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                            />
                          </div>

                          {!editingUserId && (
                            <>
                              <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                  Password
                                </label>
                                <input
                                  type="password"
                                  value={userForm.password}
                                  onChange={(event) =>
                                    setUserForm((prev) => ({
                                      ...prev,
                                      password: event.target.value,
                                    }))
                                  }
                                  required
                                  minLength={8}
                                  placeholder="Minimal 8 karakter"
                                  className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                                />
                              </div>

                              <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                  Konfirmasi Password
                                </label>
                                <input
                                  type="password"
                                  value={userForm.password_confirmation}
                                  onChange={(event) =>
                                    setUserForm((prev) => ({
                                      ...prev,
                                      password_confirmation: event.target.value,
                                    }))
                                  }
                                  required
                                  minLength={8}
                                  placeholder="Ulangi password"
                                  className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                                />
                              </div>
                            </>
                          )}

                          <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-medium text-slate-300">
                              Role Pengguna
                            </label>
                            <select
                              value={userForm.role}
                              onChange={(event) =>
                                setUserForm((prev) => ({
                                  ...prev,
                                  role: event.target.value,
                                }))
                              }
                              required
                              className="w-full rounded-xl border border-slate-700 bg-[#081426] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                            >
                              <option value="admin">Administrator</option>
                              <option value="kasir">Kasir</option>
                              <option value="pengelola_stok">Pengelola Stok</option>
                            </select>
                          </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3 border-t border-slate-700 pt-5">
                          <button
                            type="button"
                            onClick={() => {
                            setShowUserForm(false)
                            setEditingUserId(null)
                            setUserForm({
                              name: '',
                              email: '',
                              password: '',
                              password_confirmation: '',
                              role: 'kasir',
                            })
                          }}
                            className="rounded-xl border border-slate-600 px-5 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800"
                          >
                            Batal
                          </button>

                          <button
                            type="submit"
                            disabled={userSaving}
                            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {userSaving ? 'Menyimpan...' : 'Simpan Pengguna'}
                          </button>
                        </div>
                      </form>
                    )}

                      {usersLoading ? (
                        <p className="py-8 text-center text-sm text-slate-400">
                          Memuat daftar pengguna...
                        </p>
                      ) : users.length === 0 ? (
                        <p className="py-8 text-center text-sm text-slate-400">
                          Belum ada data pengguna.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[650px] text-left text-sm">
                            <thead>
                              <tr className="border-b border-slate-700 text-slate-400">
                                <th className="px-4 py-3">Nama</th>
                                <th className="px-4 py-3">Email</th>
                                <th className="px-4 py-3">Role</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Aksi</th>
                              </tr>
                            </thead>

                            <tbody>
                              {users.map((user) => (
                                <tr
                                  key={user.id}
                                  className="border-b border-slate-800 text-slate-300"
                                >
                                  <td className="px-4 py-3 font-medium text-white">
                                    {user.name}
                                  </td>
                                  <td className="px-4 py-3">{user.email}</td>
                                  <td className="px-4 py-3">
                                    {user.role === 'admin'
                                      ? 'Administrator'
                                      : user.role === 'kasir'
                                        ? 'Kasir'
                                        : 'Pengelola Stok'}
                                  </td>
                                  <td className="px-4 py-3">
                                    <span
                                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                                        user.is_active
                                          ? 'bg-emerald-500/10 text-emerald-400'
                                          : 'bg-red-500/10 text-red-400'
                                      }`}
                                    >
                                      {user.is_active ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3">
                                    {user.id !== currentUser.id && (
                                      <div className="flex flex-wrap gap-2">
                                        <button
                                          type="button"
                                          onClick={() => handleUserEdit(user)}
                                          className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-400 transition hover:bg-blue-500/20"
                                        >
                                          Edit
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() => handleUserStatusChange(user)}
                                          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                            user.is_active
                                              ? 'border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20'
                                              : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                                          }`}
                                        >
                                          {user.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                        </button>
                                      </div>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}
            </div>
          </section>
        )}

        {![
            'Produk',
            'Supplier',
            'Penjualan',
            'Riwayat Penjualan',
            'Stok Masuk',
            'Stok Keluar',
            'Laporan',
            'Pengaturan',
          ].includes(activeMenu) && (
            <>

          {/* Statistics */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total Kategori"
              value={isLoading ? '—' : totalCategories}
              icon="📁"
              color="blue"
              note="Data kategori tersimpan"
            />

            <StatCard
              title="Total Produk"
              value={isLoading ? '—' : totalProducts}
              icon="📦"
              color="green"
              note="Data produk tersimpan"
            />

            <StatCard
              title="Stok Menipis"
              value={isLoading ? '—' : lowStockProducts.length}
              icon="⚠️"
              color="orange"
              note="Berdasarkan batas stok minimum"
            />
          </section>

          {/* Stock Movement Statistics */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total Stok Masuk"
              value={
                stockSummaryLoading
                  ? '—'
                  : (stockSummary?.total_stock_in ?? 0)
              }
              icon="↓"
              color="green"
              note="Akumulasi jumlah barang masuk"
            />
            <StatCard
              title="Total Stok Keluar"
              value={
                stockSummaryLoading
                  ? '—'
                  : (stockSummary?.total_stock_out ?? 0)
              }
              icon="↑"
              color="orange"
              note="Akumulasi jumlah barang keluar"
            />
            <StatCard
              title="Transaksi Pergerakan Stok"
              value={
                stockSummaryLoading
                  ? '—'
                  : (stockSummary?.total_transactions ?? 0)
              }
              icon="↔"
              color="blue"
              note="Total transaksi stok tersimpan"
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
                icon="📁"
                title="Tambah Kategori"
                description="Kelompokkan produk"
                color="purple"
                onClick={() => openFeature('Kategori')}
              />
              <QuickAction
                icon="📥"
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
                  icon="📦"
                  title="Memuat data inventaris..."
                  description="Mengambil data dari server."
                />
              ) : totalProducts === 0 ? (
                <EmptyState
                  icon="📦"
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
                  icon="⚠️"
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
              icon="📦"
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
              icon="📁"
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

                    {/* Recent Stock Movements */}
          <section className="rounded-2xl border border-slate-700/70 bg-[#101e32] p-4 sm:p-5">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold text-white">
                  Riwayat Pergerakan Stok Terbaru
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  5 aktivitas stok masuk dan keluar terakhir
                </p>
              </div>

              <button
                type="button"
                onClick={() => openFeature('Stok Masuk')}
                className="text-left text-xs font-medium text-blue-400 transition hover:text-blue-300 sm:text-right"
              >
                Lihat Riwayat Stok →
              </button>
            </div>

            {stockSummaryError ? (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                {stockSummaryError}
              </div>
            ) : stockSummaryLoading ? (
              <p className="py-6 text-center text-sm text-slate-400">
                Memuat riwayat pergerakan stok...
              </p>
            ) : !stockSummary?.recent_movements?.length ? (
              <EmptyState
                icon="↔"
                title="Belum ada pergerakan stok"
                description="Aktivitas stok masuk dan keluar akan tampil di sini."
              />
            ) : (
              <div className="space-y-3">
                {stockSummary.recent_movements.map((movement) => (
                  <div
                    key={movement.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-700/60 bg-[#081426]/70 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-medium text-white">
                          {movement.product?.name || 'Produk tidak ditemukan'}
                        </p>

                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            movement.movement_type === 'in'
                              ? 'bg-green-400/10 text-green-300'
                              : 'bg-orange-400/10 text-orange-300'
                          }`}
                        >
                          {movement.movement_type === 'in'
                            ? 'Stok Masuk'
                            : 'Stok Keluar'}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-slate-400">
                        {movement.reason || 'Tanpa keterangan'}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {movement.created_at
                          ? new Date(movement.created_at).toLocaleString(
                              'id-ID',
                              {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              }
                            )
                          : '-'}
                      </p>
                    </div>

                    <div
                      className={`shrink-0 text-sm font-bold ${
                        movement.movement_type === 'in'
                          ? 'text-green-300'
                          : 'text-orange-300'
                      }`}
                    >
                      {movement.movement_type === 'in' ? '+' : '-'}
                      {Number(movement.quantity).toLocaleString('id-ID')}
                    </div>
                  </div>
                ))}
              </div>
            )}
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
          icon="◉"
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
