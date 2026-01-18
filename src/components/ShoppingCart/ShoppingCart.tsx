// src/components/ShoppingCart/ShoppingCart.tsx
import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../Redux/Store';
import { removeItemFromCart, updateItemQuantity, clearCart } from '../../Redux/Slices/ShoppingCartSlice';
import { ShoppingCartModel } from '../../Models/ShoppingCart'; 
import './ShoppingCart.css';

const ShoppingCart: React.FC = () => {
  const cartItems: ShoppingCartModel[] = useSelector((state: RootState) => state.cart.items);
  const dispatch = useDispatch();

   const calculateTotalPrice = () => {
 return cartItems.reduce((total, item) => total + (item.price * item.amount), 0).toFixed(2);
 };

  const handleRemoveItem = (id: string) => {
    dispatch(removeItemFromCart(id));
  };

  // פונקציה לעדכון כמות של פריט קיים בסל
  const handleQuantityChange = (id: string, newQuantity: string) => {
    const quantity = Math.max(1, parseInt(newQuantity));
    dispatch(updateItemQuantity({ id, quantity }));
  };

  // פונקציה לניקוי כל הסל
  const handleClearCart = () => {
    dispatch(clearCart());
  };

  return ( 
    <div className="shopping-cart-container"> {/* השתמשנו במחלקה שהגדרנו ב-CSS */}
    <br /><br /><br /><br /><br />
      <h2>my shopping cart</h2>
      {cartItems.length === 0 ? (
        <p>Your cart is currently empty</p>
      ) : (
        <>
          <ul>
            {cartItems.map((item: any) => ( // שינוי ל-ShoppingCartModel במקום any
              <li key={item.id}>
                <img src={item.imageUrl} alt={item.name} />
                <div>
                  <h3>{item.name}</h3>
                  <div className="item-quantity-control"> 
                    <label htmlFor={`quantity-${item.id}`}>amount:</label>
                    <input
                      type="number"
                      id={`quantity-${item.id}`}
                      min="1"
                      value={item.amount} 
                      onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                    />
                    <button onClick={() => handleRemoveItem(item.id)} className="remove-item-btn">
                      remove
                    </button>
                  </div>
                  <p className="item-total-price">total${(item.price).toFixed(2)}</p> 
                </div>
              </li>
            ))}
          </ul>
          <hr />
          <div className="clear-cart-button-container"> 
            <h3 className="total-price">Total: ${calculateTotalPrice()}</h3>
            <button onClick={handleClearCart} className="clear-cart-btn">
              נקה סל קניות
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default ShoppingCart;