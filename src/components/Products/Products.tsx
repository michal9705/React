import React, { useEffect, useState, useCallback, useRef } from 'react';
import './Products.css';
import { ProductModel } from '../../Models/Product';
import ProductDetails from '../ProductDetails/ProductDetails';

import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../Redux/Store';
import { MessageState, setMessage, clearMessage } from '../../Redux/Slices/MessageSlice'; // ודא ש-clearMessage מיובא

// --- ייבוא רכיבי MUI ---
import {
    Button,
    Popover,
    Box,
    Slider,
    Typography,
    Checkbox,
    Autocomplete,
    TextField,
    CircularProgress
} from '@mui/material';
// --- סוף ייבוא רכיבי MUI ---

// הגדרת קבועים
const PRODUCTS_PER_LOAD = 20; // כמה מוצרים לטעון בכל פעם

const Products: React.FC = () => {
    const dispatch = useDispatch();
    const currentMessage: MessageState = useSelector((state: RootState) => state.message);

    const [allProducts, setAllProducts] = useState<ProductModel[]>([]);
    const [displayedProducts, setDisplayedProducts] = useState<ProductModel[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [loadingMore, setLoadingMore] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedProduct, setSelectedProduct] = useState<ProductModel | null>(null);
    const [hasMore, setHasMore] = useState<boolean>(true);

    const currentUser = useSelector((state: RootState) => state.user.currentUser);
    const isAdmin = currentUser?.isAdmin === true;

    // --- מצב (State) לפילטרים ול-Popover ---
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const [priceRange, setPriceRange] = useState<[number, number]>([0, 50000]);
    const [minPriceValue, setMinPriceValue] = useState<number>(0);
    const [maxPriceValue, setMaxPriceValue] = useState<number>(50000);

    const [availableArtists, setAvailableArtists] = useState<string[]>([]);
    const [selectedArtists, setSelectedArtists] = useState<string[]>([]);
    // --- סוף מצב (State) לפילטרים ---

    const observerRef = useRef<HTMLDivElement>(null);
    const currentOffset = useRef(0);

    // פונקציה לטעינת מוצרים מהשרת עם פילטרים + הגבלת כמות וקיזוז
    const fetchProducts = useCallback(async (
        minPrice: number,
        maxPrice: number,
        artists: string[],
        offset: number,
        limit: number,
        append: boolean = false // האם להוסיף למוצרים קיימים או להחליף
    ) => {
        if (offset === 0 && !append) { // רק בטעינה ראשונית או איפוס מלא
            setLoading(true);
            setError(null);
            setHasMore(true);
            currentOffset.current = 0; // ודא שאתה מאפס גם את ה-ref
        } else {
            setLoadingMore(true);
        }

        try {
            const queryParams = new URLSearchParams();
            queryParams.append('price_gte', minPrice.toString());
            queryParams.append('price_lte', maxPrice.toString());
            queryParams.append('_limit', limit.toString());
            queryParams.append('_start', offset.toString());

            artists.forEach(artist => {
                queryParams.append('artist', artist);
            });

            const response = await fetch(`http://localhost:3001/products?${queryParams.toString()}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data: ProductModel[] = await response.json();

            setAllProducts(prevProducts => {
                if (append) {
                    // פלטר מוצרים חדשים שכבר קיימים ב-prevProducts כדי למנוע כפילויות
                    const uniqueNewProducts = data.filter(
                        (newProd) => !prevProducts.some((p) => p.id === newProd.id)
                    );
                    return [...prevProducts, ...uniqueNewProducts];
                } else {
                    return data; // החלף את כל המוצרים
                }
            });

            setDisplayedProducts(prevDisplayed => {
                if (append) {
                    // פלטר מוצרים חדשים שכבר קיימים ב-prevDisplayed כדי למנוע כפילויות
                    const uniqueNewDisplayed = data.filter(
                        (newProd) => !prevDisplayed.some((p) => p.id === newProd.id)
                    );
                    return [...prevDisplayed, ...uniqueNewDisplayed];
                } else {
                    return data; // החלף את כל המוצרים המוצגים
                }
            });

            currentOffset.current = offset + data.length; // עדכן את הקיזוז
            setHasMore(data.length === limit); // קבע אם יש עוד מוצרים לטעון

        } catch (err: any) {
            console.error('Error loading products:', err);
            setError('Failed to load products. Please try again.');
            setHasMore(false);
        } finally {
            if (offset === 0 && !append) {
                setLoading(false);
            } else {
                setLoadingMore(false);
            }
        }
    }, []); // אין צורך בתלויות setAllProducts, setDisplayedProducts וכו' כאן כיוון שהן פונקציות set של סטייט

    // פונקציה לטעינת רשימת האמנים הייחודיים
    const fetchArtists = useCallback(async () => {
        try {
            const response = await fetch(`http://localhost:3001/products`);
            if (!response.ok) throw new Error('Failed to fetch artists');
            const data: ProductModel[] = await response.json();

            const artists = Array.from(new Set(data.map(p => p.artist))).sort();
            setAvailableArtists(artists);
        } catch (err) {
            console.error('Error fetching artists:', err);
        }
    }, []);

    // טעינה ראשונית של מוצרים ואמנים, וגם הפעלה מחדש של הטעינה כשהפילטרים או הודעות משתנים
    useEffect(() => {
        // **אפס את הסטייט של המוצרים לפני כל טעינה חדשה שאינה טעינת "עוד"**
        // זה מבטיח שהרשימות יתחילו ריקות לפני שמוצרים חדשים נטענים.
        setAllProducts([]);
        setDisplayedProducts([]);
        currentOffset.current = 0; // ודא איפוס הקיזוז
        setHasMore(true); // הנח שיש עוד לטעון בהתחלה

        // קרא לפונקציה עם append: false כדי להבטיח החלפה מלאה של הנתונים
        fetchProducts(priceRange[0], priceRange[1], selectedArtists, 0, PRODUCTS_PER_LOAD, false);
        fetchArtists();

        // טיפול בהודעות Redux - מפעיל רענון לאחר הוספה/מחיקה
        // שימו לב: 'successfully added!' הוא דוגמה לטקסט מהודעת הצלחה של הוספה
        if (
            currentMessage.type === 'success' &&
            (currentMessage.text?.includes('added successfully!') || currentMessage.text?.includes('deleted successfully!'))
        ) {
            // לאחר זיהוי הודעת הצלחה של הוספה/מחיקה, נקה את ההודעה מ-Redux
            // וודא שהפונקציה fetchProducts נקראת ב-useEffect לאחר שינוי ב-currentMessage.text.
            // אין צורך לקרוא לה כאן שוב אם היא כבר בתלות של ה-useEffect.
            // ניקוי ההודעה יגרום ל-useEffect לרוץ שוב ולטעון מוצרים מחדש אם text הוא תלות.
            dispatch(clearMessage()); 
        }
    }, [
        fetchProducts,
        fetchArtists,
        priceRange,
        selectedArtists,
        currentMessage.text, // הוספת currentMessage.text כתלות
        currentMessage.type, // הוספת currentMessage.type כתלות
        dispatch
    ]);

    // Observer לזיהוי גלילה לתחתית הדף (Infinite Scroll)
    useEffect(() => {
        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && !loadingMore && hasMore) {
                // אם האלמנט שבתחתית נראה לעין, לא בטעינה, ויש עוד מוצרים
                fetchProducts(
                    priceRange[0],
                    priceRange[1],
                    selectedArtists,
                    currentOffset.current, // השתמש בקיזוז הנוכחי
                    PRODUCTS_PER_LOAD,
                    true // ציין שזה טעינה נוספת (append)
                );
            }
        }, { threshold: 0.1 }); // הפעל כשהאלמנט ב-10% מהמסך

        if (observerRef.current) {
            observer.observe(observerRef.current);
        }

        return () => {
            if (observerRef.current) {
                observer.unobserve(observerRef.current);
            }
        };
    }, [loadingMore, hasMore, fetchProducts, priceRange, selectedArtists]);

    // פונקציות לטיפול בפתיחה וסגירה של ה-Popover
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };
    const open = Boolean(anchorEl);
    const id = open ? 'filter-popover' : undefined;

    // פונקציה לטיפול בשינוי טווח מחירים בסליידר
    const handlePriceChange = (event: Event, newValue: number | number[]) => {
        setPriceRange(newValue as [number, number]);
    };

    // פונקציה לטיפול בשינוי בחירת אמנים
    const handleArtistChange = (event: any, newArtists: string[]) => {
        setSelectedArtists(newArtists);
    };

    // פונקציה לביצוע הסינון (תופעל בלחיצת כפתור "Apply Filters")
    const applyFilters = () => {
        // באיפוס פילטרים, נאפס את הכל ונטען מחדש מההתחלה
        setAllProducts([]);
        setDisplayedProducts([]);
        currentOffset.current = 0;
        setHasMore(true);
        fetchProducts(priceRange[0], priceRange[1], selectedArtists, 0, PRODUCTS_PER_LOAD, false); // append: false
        handleClose();
    };

    // פונקציה לאיפוס פילטרים
    const handleClearFilters = () => {
        setPriceRange([minPriceValue, maxPriceValue]);
        setSelectedArtists([]);
        // באיפוס פילטרים, נאפס את הכל ונטען מחדש מההתחלה
        setAllProducts([]);
        setDisplayedProducts([]);
        currentOffset.current = 0;
        setHasMore(true);
        fetchProducts(minPriceValue, maxPriceValue, [], 0, PRODUCTS_PER_LOAD, false); // append: false
        handleClose();
    };

    const fetchProductDetails = async (id: string) => {
        try {
            const response = await fetch(`http://localhost:3001/products/${id}`);
            if (!response.ok) throw new Error('Product not found');
            const product = await response.json();
            setSelectedProduct(product);
        } catch (error) {
            console.error('Failed to fetch product:', error);
        }
    };

    const handleDelete = async (productId: string) => {
        const confirmDelete = window.confirm('Are you sure you want to delete this product?');
        if (!confirmDelete) return;

        try {
            await fetch(`http://localhost:3001/products/${productId}`, {
                method: 'DELETE',
            });
            // לאחר מחיקה, נאפס את הכל ונטען מחדש מההתחלה כדי שהרשימה תתעדכן
            setAllProducts([]);
            setDisplayedProducts([]);
            currentOffset.current = 0;
            setHasMore(true);
            // קריאה ל-fetchProducts עם append: false כדי לוודא רענון מלא
            fetchProducts(priceRange[0], priceRange[1], selectedArtists, 0, PRODUCTS_PER_LOAD, false);
            // שלח הודעת הצלחה ל-Redux גם כאן כדי להפעיל רענון!
            dispatch(setMessage({ type: 'success', text: 'Product deleted successfully!' }));
        } catch (err: any) {
            console.error('Failed to delete product:', err);
            // שלח הודעת שגיאה ל-Redux
            dispatch(setMessage({ type: 'error', text: err.message || 'Failed to delete product. Please try again.' }));
        }
    };

    return (
        <div className="Products-container">
          <br /><br />
            {/* הסרנו את תגיות ה-<br /> ונעזר במרווחים דרך CSS */}
            <h1 className="products-title">Our Products</h1>
            
            <Box sx={{
                position: 'absolute',
                top: 150, // מוריד את הכפתורים למטה
                right: 20,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                zIndex: 1000,
            }}>
                <Button
                    aria-describedby={id}
                    variant="contained"
                    onClick={handleClick}
                    sx={{
                        mb: 1,
                        backgroundColor: '#162144', // צבע כחול כהה
                        '&:hover': {
                            backgroundColor: '#2a3b63', // גוון מעט בהיר יותר בהובר
                        }
                    }}
                >
                    Filter Products
                </Button>
                <Button
                    variant="outlined"
                    onClick={handleClearFilters}
                    sx={{
                        mb: 1,
                        borderColor: '#162144', // צבע גבול כחול כהה
                        color: '#162144', // צבע טקסט כחול כהה
                        '&:hover': {
                            borderColor: '#2a3b63', // גוון מעט בהיר יותר בהובר
                            color: '#2a3b63', // גוון מעט בהיר יותר בהובר
                        }
                    }}
                >
                    Clear Filters
                </Button>
            </Box>

            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
            >
                <Box sx={{ p: 2, minWidth: 280 }}>
                    <Typography variant="h6" gutterBottom>
                        Filter Options
                    </Typography>

                    <Typography gutterBottom>Price Range</Typography>
                    <Slider
                        value={priceRange}
                        onChange={handlePriceChange}
                        valueLabelDisplay="auto"
                        min={minPriceValue}
                        max={maxPriceValue}
                        step={10}
                        sx={{ width: '90%', ml: '5%', mb: 2 }}
                    />
                    <Typography variant="body2" color="text.secondary" align="center">
                        {`₪${priceRange[0]} - ₪${priceRange[1]}`}
                    </Typography>

                    <Typography sx={{ mt: 3 }} gutterBottom>Artist</Typography>
                    <Autocomplete
                        multiple
                        id="artists-filter"
                        options={availableArtists}
                        value={selectedArtists}
                        onChange={handleArtistChange}
                        disableCloseOnSelect
                        getOptionLabel={(option) => option}
                        renderOption={(props, option, { selected }) => (
                            <li {...props}>
                                <Checkbox
                                    style={{ marginRight: 8 }}
                                    checked={selected}
                                />
                                {option}
                            </li>
                        )}
                        renderInput={(params) => (
                            <TextField {...params} label="Select Artists" placeholder="Search artists" />
                        )}
                        sx={{ mb: 2 }}
                    />

                    <Button variant="contained" sx={{ mt: 3 }} onClick={applyFilters} fullWidth>
                        Apply Filters
                    </Button>
                </Box>
            </Popover>

            {loading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                    <CircularProgress />
                </Box>
            )}
            {error && <Typography color="error" sx={{ mt: 4, textAlign: 'center' }}>{error}</Typography>}
            {!loading && !error && displayedProducts.length === 0 && (
                <Typography sx={{ mt: 4, textAlign: 'center' }}>No products found with the current filters.</Typography>
            )}

            <div className="products-grid">
                {!loading && !error && displayedProducts.map((product) => (
                    <div
                        className="product-card"
                        key={product.id}
                        onClick={() => fetchProductDetails(product.id!)}
                        style={{ cursor: 'pointer' }}
                    >
                        <img
                            src={product.imageUrl}
                            alt={product.name}
                            style={{ cursor: 'pointer' }}
                            onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                                e.currentTarget.src = 'https://via.placeholder.com/150?text=Image+Unavailable';
                                e.currentTarget.onerror = null;
                            }}
                        />
                        <h3>{product.name}</h3>
                        <p>Artist: {product.artist}</p>
                        <p>Price: ₪{product.price}</p>
                        {isAdmin && product.id && (
                            <button
                                className="delete-button"
                                onClick={(e) => {
                                    e.stopPropagation(); // מונע את הפעלת ה-onClick של כרטיס המוצר
                                    handleDelete(product.id!);
                                }}
                            >
                                🗑️
                            </button>
                        )}
                    </div>
                ))}
            </div>

            {loadingMore && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, mb: 4 }}>
                    <CircularProgress />
                </Box>
            )}
            {!hasMore && !loading && !loadingMore && displayedProducts.length > 0 && (
                <Typography sx={{ textAlign: 'center', mt: 2, mb: 4 }}>
                    You've reached the end of the product list.
                </Typography>
            )}
            <div ref={observerRef} style={{ height: '10px' }}></div>

            {selectedProduct && (
                <ProductDetails
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                />
            )}
        </div>
    );
};

export default Products;