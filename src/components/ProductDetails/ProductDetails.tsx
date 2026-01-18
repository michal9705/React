import React, { useEffect, useState } from 'react';
import { ProductModel } from '../../Models/Product';
import { ReviewModel } from '../../Models/ReviewModel';
import './ProductDetails.css';
import { addItemToCart } from '../../Redux/Slices/ShoppingCartSlice';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import useToggle from '../../Hooks/UseToggle' // ודא שהנתיב ל-useToggle נכון
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import { v4 as uuidv4 } from 'uuid';

import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../Redux/Store';
import { ShoppingCartModel } from '../../Models/ShoppingCart';
import {
    Box,
    Typography,
    IconButton,
    List,
    ListItem,
    ListItemText,
    Rating,
    Divider,
    CircularProgress,
    TextField,
    Button,
    Alert,
    Snackbar,
} from '@mui/material';


interface Props {
    product: ProductModel;
    onClose: () => void;
}

const ProductDetails: React.FC<Props> = ({ product, onClose }) => {
    // --- זו השורה שצריך להעביר לפה ---
    const [isLiked, toggleLike] = useToggle(false); 
    // ---------------------------------

    const [reviews, setReviews] = useState<ReviewModel[]>([]);
    const [loadingReviews, setLoadingReviews] = useState<boolean>(true);
    const [reviewsError, setReviewsError] = useState<string | null>(null);

    const currentUser = useSelector((state: RootState) => state.user.currentUser);
    const currentUserId = currentUser?.id;
    const isAdmin = currentUser?.isAdmin === true; 

    const [newReviewerName, setNewReviewerName] = useState<string>('');
    const [newRating, setNewRating] = useState<number | null>(0);
    const [newComment, setNewComment] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const dispatch = useDispatch();
    const [quantity, setQuantity] = useState(1);

    const handleAddToCart = () => {
        const itemToAdd: ShoppingCartModel = {
            id: product.id,
            name: product.name,
            imageUrl: product.imageUrl,
            price: product.price,
            amount: quantity,
        };

        dispatch(addItemToCart(itemToAdd));
        alert(`Product "${product.name}" added to the cart in amount ${quantity}`);
        onClose();
    };

    const handleQuantityInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value);
        setQuantity(isNaN(value) || value < 1 ? 1 : value);
    };

    useEffect(() => {
        const fetchReviews = async () => {
            setLoadingReviews(true);
            setReviewsError(null);
            try {
                const response = await fetch(`http://localhost:3001/reviews?productId=${product.id}`);
                if (!response.ok) {
                    throw new Error('Failed to fetch reviews');
                }
                const data: ReviewModel[] = await response.json();
                setReviews(data);
            } catch (err: any) {
                console.error('Error fetching reviews:', err);
                setReviewsError('Failed to load reviews.');
            } finally {
                setLoadingReviews(false);
            }
        };

        if (product?.id) {
            fetchReviews();
        }
    }, [product.id, submitSuccess]);

    const handleSubmitReview = async () => {
        if (isAdmin) {
            setSubmitError('Administrators cannot submit reviews.');
            return;
        }

        if (!newReviewerName.trim() || newRating === null || newRating === 0 || !newComment.trim()) {
            setSubmitError('Please fill in all fields (name, rating, and comment).');
            return;
        }

        if (!currentUserId) {
            setSubmitError('You must be logged in to submit a review.');
            return;
        }

        setIsSubmitting(true);
        setSubmitError(null);
        setSubmitSuccess(false);

        const newReview: ReviewModel = {
            id: uuidv4(),
            productId: product.id!,
            reviewerName: newReviewerName,
            rating: newRating,
            comment: newComment,
            date: new Date().toISOString(),
            userId: currentUserId,
        };

        try {
            const response = await fetch('http://localhost:3001/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newReview)
            });

            if (!response.ok) {
                throw new Error('Failed to submit review');
            }

            setNewReviewerName('');
            setNewRating(0);
            setNewComment('');
            setSubmitSuccess(true);
            setReviews(prevReviews => [...prevReviews, newReview]);

        } catch (err: any) {
            console.error('Error submitting review:', err);
            setSubmitError('Failed to submit review. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteReview = async (reviewId: string, reviewUserId: string | undefined) => {
        if (!currentUserId || isAdmin || reviewUserId !== currentUserId) {
            setDeleteError('You can only delete your own reviews, and administrators cannot delete reviews.');
            return;
        }

        setDeleteError(null);
        if (!window.confirm('Are you sure you want to delete this review?')) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:3001/reviews/${reviewId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to delete review');
            }

            setReviews(prevReviews => prevReviews.filter(review => review.id !== reviewId));
            setSubmitSuccess(true);
            setSubmitError(null);

        } catch (err: any) {
            console.error('Error deleting review:', err);
            setDeleteError('Failed to delete review. Please try again.');
        }
    };

    const handleCloseSnackbar = (event?: React.SyntheticEvent | Event, reason?: string) => {
        if (reason === 'clickaway') {
            return;
        }
        setSubmitSuccess(false);
        setSubmitError(null);
        setDeleteError(null);
    };

    return (
        <div className="product-details-overlay" onClick={onClose}>
            <Box className="product-details-modal" onClick={(e) => e.stopPropagation()} sx={{ p: 4 }}>
                <IconButton
                    aria-label="close"
                    onClick={onClose}
                    sx={{
                        position: 'absolute',
                        right: 8,
                        top: 8,
                        color: (theme) => theme.palette.grey[500],
                    }}
                >
                    <CloseIcon />
                </IconButton>
                <IconButton
                    aria-label={isLiked ? "remove from favorites" : "add to favorites"}
                    onClick={toggleLike}
                    sx={{
                        color: isLiked ? 'red' : 'grey',
                        fontSize: '24px',
                        position: 'absolute',
                        right: 50,
                        top: 8,
                    }}
                >
                    {isLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                </IconButton>
                <Typography variant="h4" component="h2" gutterBottom>
                    {product.name}
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                    <img src={product.imageUrl} alt={product.name} style={{ maxWidth: '100%', maxHeight: '300px', objectFit: 'contain' }} />
                </Box>

                <Typography variant="body1">
                    <Typography component="span" fontWeight="bold">Artist:</Typography> {product.artist}
                </Typography>
                <Typography variant="body1">
                    <Typography component="span" fontWeight="bold">Description:</Typography> {product.description || 'No description available.'}
                </Typography>
                <Typography variant="h6" color="primary" sx={{ mt: 2, mb: 2 }}>
                    Price: ₪{product.price}
                </Typography>

                <Typography variant="body1" sx={{ mb: 2 }}>
                    <Typography component="span" fontWeight="bold">Purchased by:</Typography> {product.purchaseCount} buyers
                </Typography>

                <div className="quantity-control">
                    <label htmlFor="quantity-input">Amount:</label>
                    <input
                        type="number"
                        id="quantity-input"
                        min="1"
                        value={quantity}
                        onChange={handleQuantityInputChange}
                        className="quantity-input"
                    />
                </div>
                <button onClick={handleAddToCart} className="add-to-cart-button">Add to Shopping Cart</button>

                <Divider sx={{ my: 3 }} />

                {/* ----- קטע הצגת חוות דעת קיימות ----- */}
                <Typography variant="h5" gutterBottom>
                    Customer Reviews
                </Typography>

                {loadingReviews && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                        <CircularProgress />
                    </Box>
                )}
                {reviewsError && (
                    <Typography color="error" sx={{ my: 2, textAlign: 'center' }}>{reviewsError}</Typography>
                )}
                {!loadingReviews && !reviewsError && reviews.length === 0 && (
                    <Typography variant="body2" sx={{ my: 2, textAlign: 'center' }}>
                        No reviews yet for this product. Be the first to review!
                    </Typography>
                )}

                {!loadingReviews && reviews.length > 0 && (
                    <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
                        {reviews.map((review) => (
                            <React.Fragment key={review.id}>
                                <ListItem
                                    alignItems="flex-start"
                                    sx={{
                                        flexDirection: 'column',
                                        alignItems: 'flex-start',
                                        position: 'relative',
                                        pr: (review.userId && currentUserId && !isAdmin && review.userId === currentUserId) ? 6 : 0
                                    }}
                                >
                                    <Typography variant="subtitle1" component="div" sx={{ fontWeight: 'bold' }}>
                                        {review.reviewerName}
                                        {review.userId && currentUserId && !isAdmin && review.userId === currentUserId && (
                                            <IconButton
                                                aria-label="delete review"
                                                onClick={() => handleDeleteReview(review.id, review.userId)}
                                                sx={{
                                                    position: 'absolute',
                                                    right: 8,
                                                    top: 8,
                                                    color: 'error.main',
                                                    p: 0.5
                                                }}
                                            >
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        )}
                                    </Typography>
                                    <Rating value={review.rating} readOnly sx={{ mb: 0.5 }} />
                                    <Typography variant="body2" color="text.secondary">
                                        {new Date(review.date).toLocaleDateString('he-IL', { year: 'numeric', month: 'long', day: 'numeric' })}
                                    </Typography>
                                    <ListItemText
                                        primary={review.comment}
                                        sx={{ mt: 1 }}
                                    />
                                </ListItem>
                                <Divider component="li" sx={{ my: 1 }} />
                            </React.Fragment>
                        ))}
                    </List>
                )}

                <Divider sx={{ my: 3 }} />

                {/* ----- קטע טופס הוספת חוות דעת חדשה ----- */}
                <Typography variant="h5" gutterBottom>
                    Add Your Review
                </Typography>
                {/* תנאי: הטופס יוצג רק אם המשתמש אינו מנהל */}
                {!isAdmin ? (
                    <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Your Name"
                            variant="outlined"
                            value={newReviewerName}
                            onChange={(e) => setNewReviewerName(e.target.value)}
                            fullWidth
                            required
                            disabled={!currentUserId}
                        />
                        <Typography variant="subtitle1" sx={{ mt: 1 }}>Your Rating</Typography>
                        <Rating
                            name="new-rating"
                            value={newRating}
                            onChange={(event, newValue) => {
                                setNewRating(newValue);
                            }}
                            precision={1}
                            disabled={!currentUserId}
                        />
                        <TextField
                            label="Your Comment"
                            variant="outlined"
                            multiline
                            rows={4}
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            fullWidth
                            required
                            disabled={!currentUserId}
                        />
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleSubmitReview}
                            disabled={isSubmitting || !currentUserId}
                            sx={{ mt: 1 }}
                        >
                            {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Submit Review'}
                        </Button>

                        {!currentUserId && (
                            <Alert severity="info" sx={{ mt: 2 }}>
                                Please log in to submit a review.
                            </Alert>
                        )}

                        {submitError && (
                            <Alert severity="error" sx={{ mt: 2 }}>
                                {submitError}
                            </Alert>
                        )}
                    </Box>
                ) : (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                        Administrators cannot submit reviews.
                    </Alert>
                )}

                {deleteError && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        {deleteError}
                    </Alert>
                )}

                <Snackbar
                    open={submitSuccess}
                    autoHideDuration={6000}
                    onClose={handleCloseSnackbar}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                >
                    <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
                        Operation completed successfully!
                    </Alert>
                </Snackbar>
            </Box>
        </div>
    );
};

export default ProductDetails;