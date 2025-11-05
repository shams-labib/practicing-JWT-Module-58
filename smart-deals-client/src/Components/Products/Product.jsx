import React from 'react';
import { Link } from 'react-router';

const Product = ({product}) => {
    const {title, price_min, price_max, image, _id} = product;

    return (
        <div className="card bg-base-100 shadow-sm">
  <figure className="p-5">
    <img
      src={image}
      alt="Shoes"
      className="rounded-lg h-[200px] w-full object-cover"  />
  </figure>
  <div className="card-body space-y-1">
    <h2 className="card-title">{title}</h2>
    <p className='text-purple-700 font-semibold'>{price_min} - {price_max}</p>
    <Link to={`/productDetails/${_id}`} className="btn btn-outline hover:btn-primary">View more</Link>
  </div>
</div>
    );
};

export default Product;