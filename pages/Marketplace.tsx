import React, { useState, useRef } from 'react';
import { DashboardLayout } from '../components/Layout';
import { useLanguage } from '../contexts/LanguageContext';
import { useMarket, Product } from '../contexts/MarketContext';
import { useUser } from '../contexts/UserContext';
import { useNavigate } from 'react-router-dom';

export const Marketplace: React.FC = () => {
    const { t } = useLanguage();
    const { products, addProduct, markAsSold } = useMarket();
    const { user } = useUser();
    const navigate = useNavigate();
    
    // State
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const [isSellModalOpen, setIsSellModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [contactStatus, setContactStatus] = useState<'idle' | 'sending'>('idle');

    // Form State
    const [formTitle, setFormTitle] = useState('');
    const [formPrice, setFormPrice] = useState('');
    const [formCategory, setFormCategory] = useState<Product['category']>('rackets');
    const [formCondition, setFormCondition] = useState<Product['condition']>('used');
    const [formDesc, setFormDesc] = useState('');
    const [formPhone, setFormPhone] = useState('');
    const [formImages, setFormImages] = useState<string[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const categories = [
        { id: 'all', label: t('market.categories.all'), icon: 'grid_view' },
        { id: 'rackets', label: t('market.categories.rackets'), icon: 'sports_tennis' },
        { id: 'shoes', label: t('market.categories.shoes'), icon: 'footprint' },
        { id: 'apparel', label: t('market.categories.apparel'), icon: 'checkroom' },
        { id: 'accessories', label: t('market.categories.accessories'), icon: 'shopping_bag' },
    ];

    // Filter by category and exclude sold items
    const filteredProducts = products.filter(p => 
        p.status !== 'sold' && 
        (activeCategory === 'all' || p.category === activeCategory)
    );

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = e.target.files;
            const fileReaders: Promise<string>[] = [];

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                fileReaders.push(new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result as string);
                    reader.onerror = reject;
                    reader.readAsDataURL(file);
                }));
            }

            Promise.all(fileReaders).then(base64Images => {
                setFormImages(prev => [...prev, ...base64Images]);
            });
        }
    };

    const removeImage = (index: number) => {
        setFormImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleSellClick = () => {
        if (!user.isAuthenticated) {
            navigate('/auth?mode=login');
        } else {
            setIsSellModalOpen(true);
        }
    };

    const handleContact = () => {
        if (!user.isAuthenticated) {
            navigate('/auth?mode=login');
            return;
        }

        if (!selectedProduct) return;
        setContactStatus('sending');
        
        // Construct WhatsApp link
        const cleanPhone = selectedProduct.phoneNumber.replace(/\D/g, ''); // Remove non-digits
        const whatsappUrl = `https://wa.me/${cleanPhone}?text=Hola, estoy interesado en tu producto "${selectedProduct.title}" que vi en La Red.`;
        
        // Redirect after a brief delay for UX
        setTimeout(() => {
            window.open(whatsappUrl, '_blank');
            setContactStatus('idle');
        }, 800);
    };

    const handleMarkAsSold = () => {
        if (selectedProduct) {
            markAsSold(selectedProduct.id);
            setSelectedProduct(null); // Close modal
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addProduct({
            title: formTitle,
            price: parseFloat(formPrice),
            category: formCategory,
            condition: formCondition,
            description: formDesc,
            phoneNumber: formPhone,
            images: formImages.length > 0 ? formImages : ["https://lh3.googleusercontent.com/aida-public/AB6AXuD8qQFcES6M4L0GyemXSilpK0zHh2GwpIaXmTBg-jnY9zDeFoxRj8iK5wOxhhyjEEdotNKdxXfPbWoWsrZ4otOWI7wcL9i_W-RGhmKWkxSYM1FR2n3GotYkMRXqr1ivhTIOniZvOvtrVX691D77ua4q6IppKYbBM2v5EezXjEhQIAIQWYhBzX6NZtOC_cGLM0hn6d5pEAcrLg2QL8SMNKNfytfdApsx20Da2SBvl1SCWL5RlpwlaAZL3FPIXT_AiGGcrbiGvsJGOdYb"], 
            sellerName: user.name,
            sellerAvatar: user.avatar,
            location: user.location || "San José"
        });
        setIsSellModalOpen(false);
        // Reset form
        setFormTitle('');
        setFormPrice('');
        setFormDesc('');
        setFormPhone('');
        setFormImages([]);
    };

    const openProductModal = (product: Product) => {
        setSelectedProduct(product);
        setActiveImageIndex(0);
        setContactStatus('idle');
    };

    const isOwner = selectedProduct && selectedProduct.sellerName === user.name;
    const isGuest = !user.isAuthenticated;

    return (
        <DashboardLayout>
            <div className="max-w-[1200px] mx-auto space-y-8 animate-fade-in pb-20">
                {/* Header & Actions */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <div className="flex flex-col gap-2">
                        <h1 className="text-3xl md:text-5xl font-black leading-tight tracking-[-0.033em] uppercase italic text-text-main-light dark:text-white">
                            {t('market.title')}
                        </h1>
                        <p className="text-text-muted-light dark:text-gray-400 text-lg font-medium">
                            {t('market.subtitle')}
                        </p>
                    </div>
                    <button 
                        onClick={handleSellClick}
                        className="bg-primary hover:bg-primary-hover text-white px-8 py-3 rounded-full font-bold text-lg transition-all shadow-lg shadow-primary/30 hover:shadow-primary/50 flex items-center gap-2 hover:-translate-y-0.5"
                    >
                        <span className="material-symbols-outlined">add_circle</span>
                        {t('market.sellItem')}
                    </button>
                </div>

                {/* Categories Filter */}
                <div className="flex overflow-x-auto pb-4 gap-3 no-scrollbar">
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setActiveCategory(cat.id)}
                            className={`flex items-center gap-2 px-5 py-3 rounded-full font-bold whitespace-nowrap transition-all border-2 ${
                                activeCategory === cat.id
                                    ? 'bg-text-main-light dark:bg-white text-white dark:text-black border-text-main-light dark:border-white shadow-md'
                                    : 'bg-white dark:bg-surface-dark text-text-muted-light dark:text-gray-400 border-border-light dark:border-border-dark hover:border-primary hover:text-primary'
                            }`}
                        >
                            <span className={`material-symbols-outlined ${activeCategory === cat.id ? 'icon-filled' : ''}`}>{cat.icon}</span>
                            {cat.label}
                        </button>
                    ))}
                </div>

                {/* Products Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredProducts.map((product) => (
                        <div 
                            key={product.id}
                            onClick={() => openProductModal(product)}
                            className="bg-white dark:bg-surface-dark rounded-3xl overflow-hidden shadow-soft hover:shadow-hover border border-border-light dark:border-border-dark cursor-pointer group transition-all duration-300 hover:-translate-y-1"
                        >
                            {/* Image */}
                            <div className="aspect-square bg-gray-100 dark:bg-black/20 relative overflow-hidden">
                                <div className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105" style={{ backgroundImage: `url('${product.images[0]}')` }}></div>
                                {product.images.length > 1 && (
                                    <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                                        <span className="material-symbols-outlined text-[12px]">collections</span>
                                        {product.images.length}
                                    </div>
                                )}
                                <div className="absolute top-3 right-3">
                                    <span className="bg-black/60 backdrop-blur-md text-white text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide border border-white/20">
                                        {product.condition === 'new' ? t('market.condition.new') : product.condition === 'like-new' ? t('market.condition.likeNew') : t('market.condition.used')}
                                    </span>
                                </div>
                            </div>
                            
                            {/* Content */}
                            <div className="p-4 flex flex-col gap-2">
                                <div className="flex justify-between items-start">
                                    <h3 className="font-bold text-lg text-text-main-light dark:text-white leading-tight line-clamp-2 pr-2">{product.title}</h3>
                                    <p className="font-black text-xl text-primary whitespace-nowrap">{product.price === 0 ? t('market.free') : `₡${product.price.toLocaleString()}`}</p>
                                </div>
                                <p className="text-xs text-text-muted-light dark:text-gray-400 line-clamp-1">{product.location}</p>
                                <div className="flex items-center gap-2 mt-2 pt-3 border-t border-border-light dark:border-border-dark">
                                    <div className="size-6 rounded-full bg-cover bg-center" style={{ backgroundImage: `url('${product.sellerAvatar}')` }}></div>
                                    <span className="text-xs font-bold text-text-main-light dark:text-gray-300 flex-1 truncate">{product.sellerName}</span>
                                    <span className="text-[10px] text-text-muted-light">{product.date}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                    {filteredProducts.length === 0 && (
                        <div className="col-span-full py-20 text-center text-text-muted-light">
                            <span className="material-symbols-outlined text-4xl mb-2">inventory_2</span>
                            <p className="text-lg font-bold">No products found</p>
                        </div>
                    )}
                </div>

                {/* Sell Item Modal */}
                {isSellModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsSellModalOpen(false)}></div>
                        <div className="bg-surface-light dark:bg-surface-dark rounded-3xl w-full max-w-lg shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
                            <div className="p-6 border-b border-border-light dark:border-border-dark flex justify-between items-center">
                                <h2 className="text-xl font-black text-text-main-light dark:text-white uppercase italic">{t('market.form.title')}</h2>
                                <button onClick={() => setIsSellModalOpen(false)} className="text-text-muted-light hover:text-primary">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>
                            
                            <div className="p-6 overflow-y-auto">
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    {/* Image Upload Area */}
                                    <div className="space-y-2">
                                        <div 
                                            onClick={() => fileInputRef.current?.click()}
                                            className={`w-full ${formImages.length > 0 ? 'h-32' : 'aspect-video'} rounded-2xl border-2 border-dashed ${formImages.length > 0 ? 'border-primary' : 'border-border-light dark:border-border-dark'} bg-background-light dark:bg-black/20 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 transition-all relative overflow-hidden`}
                                        >
                                            <input 
                                                type="file" 
                                                ref={fileInputRef} 
                                                onChange={handleImageUpload} 
                                                className="hidden" 
                                                accept="image/*" 
                                                multiple
                                            />
                                            <span className="material-symbols-outlined text-4xl text-text-muted-light mb-2">add_photo_alternate</span>
                                            <span className="text-sm font-bold text-text-muted-light">
                                                {formImages.length > 0 ? 'Add more photos' : t('market.form.upload')}
                                            </span>
                                        </div>

                                        {/* Image Previews */}
                                        {formImages.length > 0 && (
                                            <div className="grid grid-cols-4 gap-2">
                                                {formImages.map((img, index) => (
                                                    <div key={index} className="relative aspect-square rounded-xl overflow-hidden group border border-border-light dark:border-border-dark">
                                                        <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url('${img}')` }}></div>
                                                        <button 
                                                            type="button"
                                                            onClick={() => removeImage(index)}
                                                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                                        >
                                                            <span className="material-symbols-outlined text-xs">close</span>
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Inputs */}
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('market.form.nameLabel')}</label>
                                        <input 
                                            required
                                            type="text" 
                                            value={formTitle}
                                            onChange={e => setFormTitle(e.target.value)}
                                            className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('market.form.priceLabel')}</label>
                                            <input 
                                                required
                                                type="number" 
                                                value={formPrice}
                                                onChange={e => setFormPrice(e.target.value)}
                                                className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('market.form.phoneLabel')}</label>
                                            <input 
                                                required
                                                type="tel" 
                                                value={formPhone}
                                                onChange={e => setFormPhone(e.target.value)}
                                                className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white"
                                                placeholder="+506 8000 0000"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('market.form.categoryLabel')}</label>
                                            <select 
                                                value={formCategory}
                                                onChange={e => setFormCategory(e.target.value as any)}
                                                className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white appearance-none"
                                            >
                                                <option value="rackets">{t('market.categories.rackets')}</option>
                                                <option value="shoes">{t('market.categories.shoes')}</option>
                                                <option value="apparel">{t('market.categories.apparel')}</option>
                                                <option value="accessories">{t('market.categories.accessories')}</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('market.form.conditionLabel')}</label>
                                            <select 
                                                value={formCondition}
                                                onChange={e => setFormCondition(e.target.value as any)}
                                                className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white appearance-none"
                                            >
                                                <option value="new">{t('market.condition.new')}</option>
                                                <option value="like-new">{t('market.condition.likeNew')}</option>
                                                <option value="used">{t('market.condition.used')}</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('market.form.descLabel')}</label>
                                        <textarea 
                                            rows={3}
                                            value={formDesc}
                                            onChange={e => setFormDesc(e.target.value)}
                                            className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-medium focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white resize-none"
                                        />
                                    </div>

                                    <button 
                                        type="submit"
                                        className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary/30 hover:bg-primary-hover hover:shadow-primary/50 transition-all mt-4"
                                    >
                                        {t('market.form.submit')}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {/* Product Detail Modal */}
                {selectedProduct && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedProduct(null)}></div>
                        <div className="bg-surface-light dark:bg-surface-dark rounded-3xl w-full max-w-4xl shadow-2xl relative z-10 overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
                            <button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 z-20 bg-black/20 hover:bg-black/40 text-white rounded-full p-2 backdrop-blur-md">
                                <span className="material-symbols-outlined">close</span>
                            </button>

                            {/* Image Side */}
                            <div className="w-full md:w-1/2 bg-black h-72 md:h-auto flex flex-col">
                                <div className="flex-1 relative bg-neutral-900">
                                    <div className="absolute inset-0 bg-contain bg-center bg-no-repeat transition-all duration-300" style={{ backgroundImage: `url('${selectedProduct.images[activeImageIndex]}')` }}></div>
                                </div>
                                {/* Gallery Thumbnails */}
                                {selectedProduct.images.length > 1 && (
                                    <div className="p-4 bg-black/50 overflow-x-auto whitespace-nowrap gap-2 flex no-scrollbar backdrop-blur-md">
                                        {selectedProduct.images.map((img, idx) => (
                                            <button 
                                                key={idx}
                                                onClick={() => setActiveImageIndex(idx)}
                                                className={`w-16 h-16 rounded-lg bg-cover bg-center shrink-0 border-2 transition-all ${activeImageIndex === idx ? 'border-primary opacity-100 scale-105' : 'border-transparent opacity-60 hover:opacity-100'}`}
                                                style={{ backgroundImage: `url('${img}')` }}
                                            ></button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Content Side */}
                            <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col overflow-y-auto">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="bg-primary/10 text-primary text-xs font-black px-2 py-1 rounded-md uppercase tracking-wide">
                                        {selectedProduct.category.toUpperCase()}
                                    </span>
                                    <span className="text-xs text-text-muted-light font-bold">
                                        {t('market.posted')} {selectedProduct.date}
                                    </span>
                                </div>
                                
                                <h2 className="text-2xl md:text-3xl font-black text-text-main-light dark:text-white leading-tight mb-2">{selectedProduct.title}</h2>
                                <p className="text-3xl font-black text-primary mb-6">{selectedProduct.price === 0 ? t('market.free') : `₡${selectedProduct.price.toLocaleString()}`}</p>
                                
                                <div className="space-y-6 flex-1">
                                    <div className="bg-background-light dark:bg-black/20 p-4 rounded-2xl border border-border-light dark:border-border-dark">
                                        <p className="text-text-main-light dark:text-gray-200 leading-relaxed whitespace-pre-wrap">
                                            {selectedProduct.description}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-3 rounded-2xl bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark">
                                            <span className="block text-xs text-text-muted-light font-bold uppercase mb-1">{t('market.condition.label')}</span>
                                            <span className="font-bold text-text-main-light dark:text-white">
                                                {selectedProduct.condition === 'new' ? t('market.condition.new') : selectedProduct.condition === 'like-new' ? t('market.condition.likeNew') : t('market.condition.used')}
                                            </span>
                                        </div>
                                        <div className="p-3 rounded-2xl bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark">
                                            <span className="block text-xs text-text-muted-light font-bold uppercase mb-1">{t('findMatch.location')}</span>
                                            <span className="font-bold text-text-main-light dark:text-white">{selectedProduct.location}</span>
                                        </div>
                                    </div>

                                    {/* Seller Info */}
                                    <div className="flex items-center gap-4 py-4 border-t border-border-light dark:border-border-dark">
                                        <div className="size-12 rounded-full bg-cover bg-center border-2 border-primary" style={{ backgroundImage: `url('${selectedProduct.sellerAvatar}')` }}></div>
                                        <div>
                                            <p className="font-bold text-text-main-light dark:text-white text-lg leading-none">{selectedProduct.sellerName}</p>
                                            <p className="text-xs text-text-muted-light">Member since 2024</p>
                                        </div>
                                    </div>
                                </div>

                                {isOwner ? (
                                    <button 
                                        onClick={handleMarkAsSold}
                                        className="w-full py-4 rounded-full font-bold text-lg shadow-lg transition-all mt-6 flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white shadow-red-500/30 hover:shadow-red-500/50"
                                    >
                                        <span className="material-symbols-outlined">delete_forever</span>
                                        {t('market.markAsSold')}
                                    </button>
                                ) : isGuest ? (
                                    <button 
                                        onClick={() => navigate('/auth?mode=login')}
                                        className="w-full py-4 rounded-full font-bold text-lg shadow-lg transition-all mt-6 flex items-center justify-center gap-2 bg-surface-dark dark:bg-surface-light text-white dark:text-black hover:scale-[1.02]"
                                    >
                                        <span className="material-symbols-outlined">login</span>
                                        {t('market.loginToContact')}
                                    </button>
                                ) : (
                                    <button 
                                        onClick={handleContact}
                                        disabled={contactStatus !== 'idle'}
                                        className={`w-full py-4 rounded-full font-bold text-lg shadow-lg transition-all mt-6 flex items-center justify-center gap-2 ${
                                            contactStatus === 'sending'
                                                ? 'bg-green-600 text-white cursor-wait'
                                                : 'bg-[#25D366] hover:bg-[#128C7E] text-white shadow-green-500/30 hover:shadow-green-500/50'
                                        }`}
                                    >
                                        {contactStatus === 'idle' && (
                                            <>
                                                <i className="fa-brands fa-whatsapp text-xl"></i>
                                                <span className="material-symbols-outlined">chat</span>
                                                {t('market.contact')}
                                            </>
                                        )}
                                        {contactStatus === 'sending' && (
                                             <>
                                                <span className="material-symbols-outlined animate-spin">refresh</span>
                                                {t('market.sending')}
                                             </>
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};