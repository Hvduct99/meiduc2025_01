import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { productsAPI } from '../../services/api';
import ProductCard from '../../components/user/ProductCard';

const CategoryPage = () => {
  const { slug } = useParams();
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categoryName, setCategoryName] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await productsAPI.getProducts({ category: slug });
        setProducts(response.data.data);
        if (response.data.data.length > 0) {
          // Set category name from the first product
          setCategoryName(response.data.data[0].category_name);
        } else {
          // If no products, we need to figure out the category name.
          // This is a limitation of the current API. For now, we'll just use the slug.
          setCategoryName(slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()));
        }
      } catch (err) {
        setError('Failed to fetch products for this category.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [slug]);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        Category: <span className="text-indigo-600">{categoryName}</span>
      </h1>

      {loading && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600 mx-auto"></div>
        </div>
      )}

      {error && <div className="text-center py-12 text-red-600 font-semibold">{error}</div>}

      {!loading && !error && (
        products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <ProductCard key={product.product_id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 border-2 border-dashed rounded-lg">
            <p className="text-xl text-gray-600">No products found in this category.</p>
          </div>
        )
      )}
    </div>
  );
};

export default CategoryPage;
