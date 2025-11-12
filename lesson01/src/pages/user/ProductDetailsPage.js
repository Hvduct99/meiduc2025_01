import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productsAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/solid';

const ProductDetailsPage = () => {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAdded, setIsAdded] = useState(false);
  const { slug } = useParams();
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await productsAPI.getProductBySlug(slug);
        setProduct(response.data.data);
      } catch (err) {
        setError('Product not found. Please check the URL or go back to the homepage.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 1500);
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-indigo-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading Product Details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600 font-semibold">{error}</p>
        <Link to="/" className="mt-6 inline-block px-6 py-3 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
          Go Back Home
        </Link>
      </div>
    );
  }

  if (!product) {
    return null; // Should be handled by the error state, but as a fallback.
  }

  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-2">
        <div className="p-4">
          <img src={product.image_url} alt={product.name} className="w-full h-auto object-cover rounded-lg" />
        </div>
        <div className="p-8 flex flex-col justify-center">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500">{product.category_name}</h2>
          <h1 className="text-4xl font-bold text-gray-900 mt-2">{product.name}</h1>
          <p className="text-gray-600 mt-4 text-lg">{product.description}</p>
          
          <div className="mt-6">
            {product.stock > 0 ? (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                <CheckIcon className="h-5 w-5 mr-1.5" />
                In Stock ({product.stock} available)
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                <XMarkIcon className="h-5 w-5 mr-1.5" />
                Out of Stock
              </span>
            )}
          </div>

          <div className="mt-8">
            <span className="text-5xl font-extrabold text-gray-900">${product.price.toFixed(2)}</span>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button 
              onClick={handleAddToCart}
              disabled={product.stock === 0 || isAdded}
              className={`w-full flex justify-center items-center px-8 py-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300 ${
                isAdded
                  ? 'bg-green-500 cursor-default'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              } ${product.stock === 0 ? 'bg-gray-400 cursor-not-allowed' : ''}`}
            >
              {isAdded ? 'Added!' : 'Add to Cart'}
            </button>
            <button 
              disabled={product.stock === 0}
              className="w-full flex justify-center items-center px-8 py-4 border border-indigo-600 rounded-md shadow-sm text-lg font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-200 disabled:text-gray-400 disabled:border-gray-300 disabled:cursor-not-allowed"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;
