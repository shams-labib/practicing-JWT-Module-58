import React, { Suspense } from 'react';
import { AuthContext } from '../../Firebase/Context/AuthContext';
import LatestProducts from '../Latest Products/LatestProducts';

const LatestPromise = fetch('http://localhost:3000/latest-products').then(res => res.json())

const Home = () => {



    return (
        <div>
            <Suspense fallback={<p>Loading....</p>}>
            <LatestProducts LatestPromise={LatestPromise}></LatestProducts>
            </Suspense>
        </div>
    );
};

export default Home;