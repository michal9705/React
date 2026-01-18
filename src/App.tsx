import React from 'react';
import logo from './logo.svg';
import './App.css';
import Login from './components/Login/Login';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Home from './components/Home/Home';
import Header from './components/Header/Header';
import About from './components/About/About';
import Artists from './components/Artists/Artists';
import Products from './components/Products/Products';
import AddProduct from './components/AddProduct/AddProduct';
import ShoppingCart from './components/ShoppingCart/ShoppingCart';
import MyDetails from './components/MyDetails/MyDetails';


function App() {
  return (

    <div>
      <Routes>
      <Route path='/' element={<Login></Login>}></Route>
        <Route path='Header' element={<Header></Header>}>
        <Route path='/Header/MyDetails' element={<MyDetails ></MyDetails>}></Route>
          <Route path='ShoppingCart' element={<ShoppingCart></ShoppingCart>}></Route>
          <Route path='Home' element={<Home></Home>}></Route>
          <Route path='Artists' element={<Artists></Artists>}></Route>
          <Route path='About' element={<About></About>}></Route>
          <Route path='Products' element={<Products></Products>}></Route>
          <Route path="/Header/AddProduct" element={<AddProduct></AddProduct>} />
        </Route>
      </Routes>

    </div>


  );
}

export default App;