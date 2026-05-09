import { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  ChevronDown, 
  UtensilsCrossed, 
  Image as ImageIcon,
  AlertCircle,
  PackageOpen
} from 'lucide-react';
import { menuService } from '../../../../services/merchant/menu.service';
import { getCurrentUser } from '../../../../services/user/user.service';
import { logout } from '../../../../services/auth/auth.service';
import type { Category, MenuItem } from '../../../../types/menu.types';
import { Button } from '../../../../components/ui/Button/Button';
import { Input } from '../../../../components/ui/Input/Input';
import { Modal } from '../../../../components/ui/Modal/Modal';
import { useTheme } from '../../../../app/providers/ThemeProvider';
import { useToast } from '../../../../components/feedback/Toast';
import Swal from 'sweetalert2';
import './MenuManagement.css';

export function MenuManagement() {
  const user = useMemo(() => getCurrentUser(), []);
  const { showToast } = useToast();
  const { resolvedTheme } = useTheme();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  // Modal states
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  // Form states
  const [categoryName, setCategoryName] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [itemPrice, setItemPrice] = useState<string>('');
  const [itemImageUrl, setItemImageUrl] = useState('');

  // Loading states for actions
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [isSavingItem, setIsSavingItem] = useState(false);

  useEffect(() => {
    // Role protection - Redirect non-merchants
    if (user && user.role !== 'MERCHANT') {
      const targetDashboard = `/dashboard/${user.role.toLowerCase()}`;
      window.location.href = targetDashboard; // Force hard redirect for safety
      return;
    }
    fetchMenu();
  }, [user?.role, user?.userId]);

  const fetchMenu = async () => {
    if (!user?.userId) {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const data = await menuService.getMerchantMenu(user.userId);
      setCategories(data);
      // Expand all by default
      const expanded: Record<string, boolean> = {};
      data.forEach(cat => expanded[cat.id] = true);
      setExpandedCategories(expanded);
    } catch (error) {
      showToast({ title: 'Failed to fetch menu items', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (id: string) => {
    setExpandedCategories(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddCategory = () => {
    setEditingCategory(null);
    setCategoryName('');
    setIsCategoryModalOpen(true);
  };

  const handleEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setCategoryName(cat.name);
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = async () => {
    if (!user?.userId) return;
    setIsSavingCategory(true);
    try {
      if (editingCategory) {
        await menuService.updateCategory(editingCategory.id, { name: categoryName });
        Swal.fire({
          icon: 'success',
          title: 'Updated',
          text: 'Category name has been changed.',
          toast: true,
          position: 'top-end',
          timer: 3000,
          showConfirmButton: false,
          background: resolvedTheme === 'dark' ? '#262626' : '#FFFFFF',
          color: resolvedTheme === 'dark' ? '#FFFFFF' : '#171717'
        });
      } else {
        await menuService.addCategory(user.userId, { name: categoryName });
        Swal.fire({
          icon: 'success',
          title: 'Created',
          text: 'New category has been added to your menu.',
          toast: true,
          position: 'top-end',
          timer: 3000,
          showConfirmButton: false,
          background: resolvedTheme === 'dark' ? '#262626' : '#FFFFFF',
          color: resolvedTheme === 'dark' ? '#FFFFFF' : '#171717'
        });
      }
      setIsCategoryModalOpen(false);
      fetchMenu(); // Re-fetch in background
    } catch (error) {
      showToast({ title: 'Failed to save category', type: 'error' });
    } finally {
      setIsSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    const confirmed = await Swal.fire({
      title: 'Delete Category?',
      text: 'This will remove all items within this category. This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      confirmButtonColor: '#E8372C',
      cancelButtonColor: '#737373',
      background: resolvedTheme === 'dark' ? '#262626' : '#FFFFFF',
      color: resolvedTheme === 'dark' ? '#FFFFFF' : '#171717'
    });
    
    if (!confirmed.isConfirmed) return;
    
    try {
      await menuService.deleteCategory(id);
      Swal.fire({
        icon: 'success',
        title: 'Deleted',
        text: 'Category has been removed.',
        timer: 1500,
        showConfirmButton: false,
        background: resolvedTheme === 'dark' ? '#262626' : '#FFFFFF',
        color: resolvedTheme === 'dark' ? '#FFFFFF' : '#171717'
      });
      fetchMenu();
    } catch (error) {
      showToast({ title: 'Failed to delete category', type: 'error' });
    }
  };

  const handleAddItem = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setEditingItem(null);
    setItemName('');
    setItemDescription('');
    setItemPrice('');
    setItemImageUrl('');
    setIsItemModalOpen(true);
  };

  const handleEditItem = (categoryId: string, item: MenuItem) => {
    setSelectedCategoryId(categoryId);
    setEditingItem(item);
    setItemName(item.name);
    setItemDescription(item.description || '');
    setItemPrice(item.price.toString());
    setItemImageUrl(item.imageUrl || '');
    setIsItemModalOpen(true);
  };

  const handleSaveItem = async () => {
    if (!selectedCategoryId) return;
    const price = parseFloat(itemPrice);
    if (isNaN(price)) {
      showToast({ title: 'Enter a valid price', type: 'error' });
      return;
    }

    setIsSavingItem(true);
    try {
      if (editingItem) {
        await menuService.updateMenuItem(editingItem.id, {
          name: itemName,
          description: itemDescription,
          price: price,
          imageUrl: itemImageUrl
        });
        Swal.fire({
          icon: 'success',
          title: 'Item Updated',
          text: `${itemName} has been updated successfully.`,
          toast: true,
          position: 'top-end',
          timer: 3000,
          showConfirmButton: false,
          background: resolvedTheme === 'dark' ? '#262626' : '#FFFFFF',
          color: resolvedTheme === 'dark' ? '#FFFFFF' : '#171717'
        });
      } else {
        await menuService.addMenuItem(selectedCategoryId, {
          name: itemName,
          description: itemDescription,
          price: price,
          imageUrl: itemImageUrl
        });
        Swal.fire({
          icon: 'success',
          title: 'Product Added',
          text: `${itemName} is now live on your menu!`,
          background: resolvedTheme === 'dark' ? '#262626' : '#FFFFFF',
          color: resolvedTheme === 'dark' ? '#FFFFFF' : '#171717',
          confirmButtonColor: 'var(--color-primary-500)'
        });
      }
      setIsItemModalOpen(false);
      fetchMenu(); // Re-fetch in background
    } catch (error) {
      showToast({ title: 'Failed to save item', type: 'error' });
    } finally {
      setIsSavingItem(false);
    }
  };

  const handleDeleteItem = async (id: string) => {
     const confirmed = await Swal.fire({
      title: 'Remove from Menu?',
      text: 'Are you sure you want to permanently delete this item?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      confirmButtonColor: '#E8372C',
      cancelButtonColor: '#737373',
      background: resolvedTheme === 'dark' ? '#262626' : '#FFFFFF',
      color: resolvedTheme === 'dark' ? '#FFFFFF' : '#171717'
    });

    if (!confirmed.isConfirmed) return;
    
    try {
      await menuService.deleteMenuItem(id);
      Swal.fire({
        icon: 'success',
        title: 'Removed',
        text: 'The item has been deleted from your menu.',
        timer: 1500,
        showConfirmButton: false,
        background: resolvedTheme === 'dark' ? '#262626' : '#FFFFFF',
        color: resolvedTheme === 'dark' ? '#FFFFFF' : '#171717'
      });
      fetchMenu();
    } catch (error) {
      showToast({ title: 'Failed to delete item', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="menu-loading">
        <div className="spinner" />
        <p>Polishing your menu...</p>
      </div>
    );
  }

  if (user && !user.userId) {
    return (
      <div className="container py-5 text-center">
        <div className="card border-0 shadow-sm p-5 bg-white mx-auto mt-5" style={{ maxWidth: '500px', borderRadius: '24px' }}>
          <div className="card-body">
            <div className="mb-4 text-warning">
              <AlertCircle size={64} strokeWidth={1.5} />
            </div>
            <h2 className="fw-bold mb-3">Sync Required</h2>
            <p className="text-muted mb-4">
              Your session needs to be refreshed to access the latest merchant tools. 
            </p>
            <Button onClick={() => { logout(); window.location.href = '/login'; }} variant="primary" fullWidth size="lg">
              Sign In to Sync
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="menu-mgmt-v2">
      {/* Header */}
      <div className="menu-mgmt-header">
        <div className="menu-mgmt-title">
          <h1>Menu Management</h1>
          <p>Organize your products and categories effortlessly</p>
        </div>
        <Button onClick={handleAddCategory} leftIcon={<Plus size={18} />}>
          Add Category
        </Button>
      </div>

      {categories.length === 0 ? (
        <div className="category-card" style={{ padding: '60px 40px', textAlign: 'center' }}>
          <div className="empty-icon-box">
             <UtensilsCrossed size={32} />
          </div>
          <h3 className="h4 fw-bold mb-2">Build your menu</h3>
          <p className="text-muted mb-6">Create categories to start showcasing your food to customers.</p>
          <Button variant="outline" onClick={handleAddCategory}>
            Create First Category
          </Button>
        </div>
      ) : (
        <div className="categories-list">
          {categories.map((category) => (
            <div key={category.id} className="category-card">
              <div 
                className="category-header" 
                onClick={() => toggleCategory(category.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleCategory(category.id);
                  }
                }}
              >
                <div className="category-info">
                  <div className={`category-expand-icon ${expandedCategories[category.id] ? 'category-expand-icon--active' : ''}`}>
                    <ChevronDown size={20} />
                  </div>
                  <div>
                    <h2 className="category-name">{category.name}</h2>
                    <span className="category-count">{category.menuItems?.length || 0} items total</span>
                  </div>
                </div>
                <div className="category-actions" onClick={(e) => e.stopPropagation()}>
                  <button className="action-icon-btn" onClick={() => handleEditCategory(category)} title="Edit Category">
                    <Edit2 size={16} />
                  </button>
                  <button className="action-icon-btn action-icon-btn--danger" onClick={() => handleDeleteCategory(category.id)} title="Delete Category">
                    <Trash2 size={16} />
                  </button>
                  <div style={{ marginLeft: '12px' }}>
                    <Button size="sm" variant="outline" onClick={() => handleAddItem(category.id)} leftIcon={<Plus size={14} />}>
                      Add Item
                    </Button>
                  </div>
                </div>
              </div>

              {expandedCategories[category.id] && (
                <div className="items-list">
                  <div className="items-grid">
                    {category.menuItems?.map((item) => (
                      <div key={item.id} className="item-card-v2">
                        <div className="item-visual">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="item-img" />
                          ) : (
                            <ImageIcon className="item-placeholder" size={32} strokeWidth={1} />
                          )}
                        </div>
                        <div className="item-details">
                          <div className="item-main">
                            <h3 className="item-name" title={item.name}>{item.name}</h3>
                            <span className="item-price">R{item.price.toFixed(2)}</span>
                          </div>
                          <p className="item-desc">{item.description || 'No description provided.'}</p>
                          <div className="item-footer">
                            <span className={`availability-badge availability-badge--${item.isAvailable}`}>
                              {item.isAvailable ? 'Available' : 'Sold Out'}
                            </span>
                            <div className="item-actions">
                              <button className="action-icon-btn" onClick={() => handleEditItem(category.id, item)} title="Edit Item">
                                <Edit2 size={14} />
                              </button>
                              <button className="action-icon-btn action-icon-btn--danger" onClick={() => handleDeleteItem(item.id)} title="Delete Item">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {(!category.menuItems || category.menuItems.length === 0) && (
                    <div className="empty-category-notice">
                      <div className="empty-icon-box" style={{ width: '40px', height: '40px' }}>
                        <PackageOpen size={20} />
                      </div>
                      <p>This category is empty. Let's add some items!</p>
                      <Button size="sm" variant="ghost" onClick={() => handleAddItem(category.id)}>
                        Add your first item
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Category Modal */}
      <Modal 
        isOpen={isCategoryModalOpen} 
        onClose={() => setIsCategoryModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Add New Category'}
      >
        <div style={{ padding: '8px 0' }}>
          <Input
            label="Category Name"
            placeholder="e.g. Traditional Food, Platters, Desserts"
            value={categoryName}
            autoFocus
            onChange={(e) => setCategoryName(e.target.value)}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
            <Button variant="ghost" onClick={() => setIsCategoryModalOpen(false)} disabled={isSavingCategory}>Cancel</Button>
            <Button onClick={handleSaveCategory} isLoading={isSavingCategory} disabled={!categoryName.trim()}>
              {editingCategory ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Item Modal */}
      <Modal
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        title={editingItem ? 'Edit Item Details' : 'Add New Item'}
      >
        <div className="form-grid">
          <div className="form-full">
            <Input
              label="Item Name"
              placeholder="e.g. Half Chicken & Chips"
              value={itemName}
              autoFocus
              onChange={(e) => setItemName(e.target.value)}
            />
          </div>
          <div className="form-full">
             <Input
              label="Price (ZAR)"
              type="number"
              placeholder="0.00"
              value={itemPrice}
              onChange={(e) => setItemPrice(e.target.value)}
            />
          </div>
          <div className="form-full">
            <label className="form-label" style={{ display: 'block', marginBottom: '8px', fontSize: '12px', fontWeight: 'bold' }}>
              Description
            </label>
            <textarea 
              className="form-textarea"
              placeholder="Describe what makes this item special..."
              value={itemDescription}
              onChange={(e) => setItemDescription(e.target.value)}
            />
          </div>
          <div className="form-full">
             <Input
              label="Image URL"
              placeholder="Paste a direct link to an image"
              value={itemImageUrl}
              onChange={(e) => setItemImageUrl(e.target.value)}
            />
          </div>
          <div className="form-full" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
            <Button variant="ghost" onClick={() => setIsItemModalOpen(false)} disabled={isSavingItem}>Cancel</Button>
            <Button onClick={handleSaveItem} isLoading={isSavingItem} disabled={!itemName.trim() || !itemPrice}>
              {editingItem ? 'Save Changes' : 'Add to Menu'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default MenuManagement;
