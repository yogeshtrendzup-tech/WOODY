import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { WishlistProvider } from "./context/WishlistContext";
import { CartProvider } from "./context/CartContext";
import { ProductProvider } from "./context/ProductContext";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <WishlistProvider>
        <CartProvider>
          <ProductProvider>
            <App />
          </ProductProvider>

        <ToastContainer
  position="top-right"
  autoClose={3000}
  hideProgressBar={false}
  newestOnTop
  closeOnClick={false}
  pauseOnHover={false}
  pauseOnFocusLoss={false}
  draggable={false}
  closeButton={true}
  theme="light"
  limit={4}
/>

        </CartProvider>
      </WishlistProvider>
    </BrowserRouter>
  </React.StrictMode>
);