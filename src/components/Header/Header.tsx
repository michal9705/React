// Header.tsx
import React from 'react';
import './Header.css';
import { useNavigate, Outlet } from 'react-router';
import { useSelector } from 'react-redux';
import { RootState } from '../../Redux/Store';
// אין צורך לייבא את User כאן אם לא משתמשים בו ישירות,
// אבל לרוב טוב להגדיר את הטיפוס המדויק.

const Header: React.FC = () => {
    debugger;

    // הגישה ל-user תהיה דרך state.user.currentUser
    const currentUser = useSelector((state: RootState) => state.user.currentUser);

    const isAdmin = currentUser?.isAdmin === true; // עכשיו זה אמור להיות תקין

    console.log("Current User from Redux:", currentUser);
    console.log("Is Admin:", isAdmin);

    const navigate = useNavigate();

    return (
        <div>
            <nav className="navbar">
                <ul className="navbar-nav">
                    <li className="nav-item">
                        <a className="nav-link" onClick={() => navigate('/Header/Home')}>homePage</a>
                    </li>
                    <li className="nav-item">
                        <a className="nav-link" onClick={() => navigate('/Header/Products')}>products</a>
                    </li>
                    <li className="nav-item">
                        <a className="nav-link" onClick={() => navigate('/Header/Artists')}>artists</a>
                    </li>
                    <li className="nav-item">
                        <a className="nav-link" onClick={() => navigate('/Header/About')}>about</a>
                    </li>
                    <li className="nav-item">
                        <a className="nav-link" onClick={() => navigate('/Header/MyDetails')}>MyDetails</a>
                    </li>
                    <li className="nav-item">
                        <a className="nav-link" onClick={() => navigate('/Header/ShoppingCart')}>ShoppingCart</a>
                    </li>
                    {isAdmin && (
                        <li className="nav-item">
                            <a className="nav-link" onClick={() => navigate('/Header/AddProduct')}>Add new product</a>
                        </li>
                    )}
                </ul>
            </nav>

            <Outlet />
        </div>
    );
};

export default Header;