import React, { useState } from 'react';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { setMessage } from '../../Redux/Slices/MessageSlice'; // ודא שנתיב זה נכון!
// וודא שאתה לא מייבא את setShouldRefreshProducts כאן (כי נבטל אותו)

// ייבוא קומפוננטות Material-UI
import {
    Box,
    TextField,
    Button,
    Typography,
    CircularProgress,
    Paper,
} from '@mui/material';

interface NewProductData {
    name: string;
    artist: string;
    price: number;
    imageUrl: string;
}

const AddProduct: React.FC = () => {
    const dispatch = useDispatch();

    const [name, setName] = useState('');
    const [artist, setArtist] = useState('');
    const [price, setPrice] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const isValidImageUrl = (url: string) => {
        try {
            new URL(url);
            return /\.(jpeg|jpg|gif|png|webp)$/i.test(url);
        } catch (_) {
            return false;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const parsedPrice = parseFloat(price);
        if (isNaN(parsedPrice) || parsedPrice <= 0) {
            dispatch(setMessage({ type: 'error', text: 'Please enter a valid positive price.' }));
            setIsLoading(false);
            return;
        }

        if (!isValidImageUrl(imageUrl)) {
            dispatch(setMessage({ type: 'error', text: 'Please enter a valid image URL (e.g., .jpg, .png).' }));
            setIsLoading(false);
            return;
        }

        const newProduct: NewProductData = {
            name,
            artist,
            price: parsedPrice,
            imageUrl,
        };

        try {
            await axios.post('http://localhost:3001/products', newProduct);
            // נמשיך לשלוח הודעת הצלחה ל-Redux
            dispatch(setMessage({ type: 'success', text: `Product "${name}" added successfully!` }));
            // **אין כאן קריאה ל-setShouldRefreshProducts**

            setName('');
            setArtist('');
            setPrice('');
            setImageUrl('');
        } catch (error: any) {
            console.error('Error adding product:', error);
            dispatch(setMessage({
                type: 'error',
                text: error.response?.data?.message || 'Failed to add product. Please try again.'
            }));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Box
            component={Paper}
            elevation={3}
            sx={{
                p: 4,
                maxWidth: 500,
                margin: 'auto',
                mt: 4,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
            }}
        >
            <br /><br /><br />
            <Typography variant="h5" component="h1" gutterBottom align="center">
                Add New Artwork
            </Typography>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <TextField
                    label="Artwork Title"
                    variant="outlined"
                    fullWidth
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />
                <TextField
                    label="Artist Name"
                    variant="outlined"
                    fullWidth
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    required
                />
                <TextField
                    label="Price"
                    variant="outlined"
                    fullWidth
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    inputProps={{ min: "0.01", step: "0.01" }}
                />
                <TextField
                    label="Image URL"
                    variant="outlined"
                    fullWidth
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="e.g., https://example.com/image.jpg"
                    required
                />

                {imageUrl && isValidImageUrl(imageUrl) && (
                    <Box sx={{ mt: 2, textAlign: 'center' }}>
                        <Typography variant="subtitle2" gutterBottom>
                            Image Preview:
                        </Typography>
                        <img
                            src={imageUrl}
                            alt="Product Preview"
                            style={{ maxWidth: '100%', height: 'auto', maxHeight: '200px', borderRadius: '4px', border: '1px solid #ddd' }}
                            onError={(e) => {
                                e.currentTarget.src = 'https://via.placeholder.com/150?text=Image+Load+Error';
                                dispatch(setMessage({ type: 'error', text: 'Failed to load image from URL for preview.' }));
                            }}
                        />
                    </Box>
                )}

                <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    fullWidth
                    disabled={isLoading}
                    sx={{ mt: 3 }}
                >
                    {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Add Product'}
                </Button>
            </form>
        </Box>
    );
};

export default AddProduct;