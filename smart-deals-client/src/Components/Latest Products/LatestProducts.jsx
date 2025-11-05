import React, { use } from 'react';
import Product from '../Products/Product';

const LatestProducts = ({LatestPromise}) => {

    const data = use(LatestPromise);


    return (
        <div>
            <h1 className='text-5xl text-center font-semibold my-7'>Recent <span className='text-primary'>Products</span></h1>
           <div className='grid grid-cols-1 lg:grid-cols-3 md:grid-cols-2 gap-5'>
             {
                data.map((product, index) => <Product key={index}  product={product}></Product>)
            }
           </div>

           <div className=' flex items-center justify-center my-[40px]'>
            <button className='btn-primary px-8 py-2 rounded-lg cursor-pointer'>Show All</button>
           </div>
           
        </div>
    );
};

export default LatestProducts;