import React, { useContext } from 'react';
import { AuthContext } from '../Firebase/Context/AuthContext';
import { Navigate } from 'react-router';

const PrivateRoute = ({children}) => {
 
    const {user, loading} = useContext(AuthContext);

    if (loading) {
        return <div>Loading...</div>; // or spinner
    }

    if(!user){
        return <Navigate to={'/register'}></Navigate>
    }

    return children;
};

export default PrivateRoute;