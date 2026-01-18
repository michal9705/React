
import React from 'react';
import './Home.css';
import LocationOnIcon from '@mui/icons-material/LocationOn'; 
import useToggle from '../../Hooks/UseToggle'; 
import { Box, Typography, IconButton, Button } from '@mui/material';

const Home: React.FC = () => {
    const [showAddress, toggleAddress] = useToggle(false); 

  return (
    <div className="home-container">
      <br /><br /><br /><br />
      <div className="full-screen-image" style={{ backgroundImage: "url('/images/img1.png')" }} />
      <div className="full-screen-image" style={{ backgroundImage: "url('/images/img2.png')" }} />
      <div className="full-screen-image" style={{ backgroundImage: "url('/images/img3.png')" }} />
       <IconButton
        aria-label="show store address"
        onClick={toggleAddress} 
        sx={{
          position: 'fixed', 
          bottom: 20,      
          left: 20,      
          backgroundColor: 'primary.main', 
          color: 'white',   
          '&:hover': {
            backgroundColor: 'primary.dark', 
          },
          zIndex: 1000,     
          p: 2,             
          borderRadius: '50%', 
        }}
      >
        <LocationOnIcon sx={{ fontSize: 30 }} /> 
      </IconButton>

      {showAddress && (
        <Box
          sx={{
            position: 'fixed',
            bottom: 80, 
            left: 20,
            backgroundColor: 'white',
            border: '1px solid #ccc',
            borderRadius: '8px',
            padding: '15px',
            boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
            zIndex: 999,
            maxWidth: '250px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}
        >
          <Typography variant="h6" component="p" gutterBottom>
            כתובת החנות שלנו:
          </Typography>
          <Typography variant="body1">
           רחוב קינג ג'ורג' 213,
          </Typography>
          <Typography variant="body1">
            תל אביב
          </Typography>
          <Typography variant="body2" color="text.secondary">
            שעות פתיחה: א-ה: 9:00-18:00, ו: 9:00-14:00
          </Typography>
          <Button 
            onClick={toggleAddress} // סוגר את החלונית
            variant="outlined" 
            color="primary" 
            size="small"
            sx={{ mt: 1 }}
          >
            סגור
          </Button>
        </Box>
      )}
    </div>
  );
};


export default Home;