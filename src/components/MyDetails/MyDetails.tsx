import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux'; 
import { useNavigate } from 'react-router-dom';
import { User} from '../../Models/User'; 
import { updateUser } from '../../Redux/Slices/UserSlice';
import { RootState } from '../../Redux/Store'; 

import {
    Box,
    Typography,
    TextField,
    Button,
    CircularProgress,
    Alert,
    Snackbar,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

// **** MyDetailsProps is no longer needed since it's standalone ****
// interface MyDetailsProps {
//   user: User | null;
//   onClose: () => void;
// }

// Removed MyDetailsProps from FC generic
const MyDetails: React.FC = () => {
    // Fetch currentUser directly from Redux
    const currentUser = useSelector((state: RootState) => state.user.currentUser); 
    const dispatch = useDispatch();
    const navigate = useNavigate(); // Initialize navigate hook

    // We'll manage the dialog's open state internally if it's a standalone component
    // If you want it to be a full-page component (not a dialog), you'd remove `open` state and `Dialog`
    const [open, setOpen] = useState(true); // Always open when this component is rendered as a standalone route

    // State for form fields, initialized from currentUser
    const [editedFirstName, setEditedFirstName] = useState(currentUser?.name || ''); // Use firstName consistently
    const [editedEmail, setEditedEmail] = useState(currentUser?.email || '');
    
    const [isLoading, setIsLoading] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Update form fields if currentUser changes (e.g., after initial load or a Redux update)
    useEffect(() => {
        if (currentUser) {
            setEditedFirstName(currentUser.name || ''); // Ensure it's not undefined
            setEditedEmail(currentUser.email || '');
        } else {
           
            setOpen(false); 
            navigate('/login'); 
        }
    }, [currentUser, navigate]); 
    const handleClose = () => {
        setOpen(false);
        navigate(-1); 
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!currentUser) { // Check if currentUser exists before trying to update
            setSubmitError('User data not available. Please log in.');
            return;
        }

        setIsLoading(true);
        setSubmitError(null);
        setSubmitSuccess(false);
        const updatedUser: User = {
            ...currentUser, // Keep existing user properties
            name: editedFirstName, // Use firstName
            email: editedEmail,
        };

        try {
           
            dispatch(updateUser(updatedUser)); 

            setSubmitSuccess(true);

        } catch (error: any) {
            console.error('Failed to update profile:', error);
            setSubmitError(error.message || 'Failed to update profile. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCloseSnackbar = (event?: React.SyntheticEvent | Event, reason?: string) => {
        if (reason === 'clickaway') {
            return;
        }
        setSubmitSuccess(false);
        setSubmitError(null);
    };

    // Render logic for when no user is found (e.g., not logged in)
    if (!currentUser) {
        return (
            <Dialog open={open} onClose={handleClose} aria-labelledby="my-details-dialog-title">
                <DialogTitle id="my-details-dialog-title">
                    My Details
                    <IconButton
                        aria-label="close"
                        onClick={handleClose}
                        sx={{
                            position: 'absolute',
                            right: 8,
                            top: 8,
                            color: (theme) => theme.palette.grey[500],
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent dividers>
                    <Typography variant="body1">
                        Please log in to view your details. Redirecting...
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Close</Button>
                </DialogActions>
            </Dialog>
        );
    }

    // Main rendering logic for the form when a user is found
    return (
        <Dialog open={open} onClose={handleClose} aria-labelledby="my-details-dialog-title">
            <DialogTitle id="my-details-dialog-title">
                My Details
                <IconButton
                    aria-label="close"
                    onClick={handleClose}
                    sx={{
                        position: 'absolute',
                        right: 8,
                        top: 8,
                        color: (theme) => theme.palette.grey[500],
                    }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent dividers>
                <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 2 }}>
                    <TextField
                        label="First Name"
                        variant="outlined"
                        fullWidth
                        value={editedFirstName}
                        onChange={(e) => setEditedFirstName(e.target.value)}
                        required
                    />
                    <TextField
                        label="Email"
                        variant="outlined"
                        fullWidth
                        type="email"
                        value={editedEmail}
                        onChange={(e) => setEditedEmail(e.target.value)}
                        required
                    />

                    {submitError && (
                        <Alert severity="error" sx={{ mt: 2 }}>{submitError}</Alert>
                    )}
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} color="secondary">
                    Cancel
                </Button>
                <Button type="submit" variant="contained" onClick={handleSubmit} disabled={isLoading}>
                    {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Save Changes'}
                </Button>
            </DialogActions>

            <Snackbar
                open={submitSuccess}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            >
                <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
                    Profile updated successfully!
                </Alert>
            </Snackbar>
        </Dialog>
    );
};

export default MyDetails;