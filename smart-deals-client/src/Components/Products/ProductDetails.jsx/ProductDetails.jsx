import React, { useContext, useEffect, useRef, useState } from 'react';
import { data, useLoaderData } from 'react-router';
import { AuthContext } from '../../../Firebase/Context/AuthContext';
import Swal from 'sweetalert2';


const ProductDetails = () => {
  const {_id : productId} = useLoaderData();
  const [bids, setBids] = useState([]);
  const bidsRef = useRef(null)
  const {user} = useContext(AuthContext)

  useEffect(()=>{
    fetch(`http://localhost:3000/products/bids/${productId}`)
    .then(res => res.json())
    .then(data => {
        console.log('bids for this mal', data) 
        setBids(data)
    })
  }, [productId])

  const handleBidsModals = ()=>{
    bidsRef.current.showModal()
  }

  const handleBidsSubmit = (e)=>{
    e.preventDefault()
    const bids = e.target.bid.value;
    const name = e.target.name.value;
    const email = e.target.email.value;
    console.log(productId, name, email, bids)

    

    const newBid = {
        product : productId,
        buyer_name : name,
        buyer_email : email,
        bid_price : bids,
        buyer_image : user?.photoURL,
        status : "pending"
    }

    // -------

    fetch('http://localhost:3000/bids', {
        method:'POST',
        headers: {
            "content-type" : "application/json"
        },
        body: JSON.stringify(newBid)
    }).then(res => res.json()).then(data =>{
        console.log('after bidding', data)
        if(data.insertedId){
            bidsRef.current.close();
              Swal.fire({
             title: "Good job!",
             text: "Your bids has been added",
             icon: "success"
           })   
         //  added the new bids
         newBid._id = data.insertedId;
         const newBids = [...bids, newBid];
         newBids.sort((a,b)=> b.bid_price - a.bid_price)
         setBids(newBids)
        }
    })
  }

  
    
    return (
        <div>
           {/* Product info */}

            <div>
                <div>

                </div>
                
                <div>
                    <button onClick={handleBidsModals} className=" btn btn-primary">I want Buy This Product</button>


                    {/* Open the modal using document.getElementById('ID').showModal() method */}
<dialog ref={bidsRef}  className="modal modal-bottom sm:modal-middle">
  <div className="modal-box">
    <h3 className="font-bold  text-xl">Give Seller Your Offered Price</h3>
     <form onSubmit={handleBidsSubmit}>
        <fieldset className="fieldset">
          <label className="label">Name</label>
          <input type="text" className="input" defaultValue={user?.displayName} readOnly name='name' />

          {/* Email */}

          <label className="label">Email</label>
          <input type="email" className="input" readOnly defaultValue={user?.email} name='email'  />

          {/* Bids */}

          <label className='label'>Bids</label>
          <input type="text" className="input" placeholder='Your Bids' name='bid'  />


          <button className="btn btn-neutral mt-4">Please your bid</button>
        </fieldset>
     </form>
     <div className="modal-action">
      <form method="dialog">
        {/* if there is a button in form, it will close the modal */}
        <button className="btn">Cancel</button>
      </form>
    </div>
  </div>
</dialog>
                </div>
            </div>

           {/* Bids for products */}

           <div>
             <h3 className="text-3xl">Bids for this product: <span>{bids.length}</span></h3>

             <div className="overflow-x-auto">
  <table className="table">
    {/* head */}
    <thead>
      <tr>
        <th>
            SL NO.
        </th>
        <th> Buyer Name</th>
        <th>Buyer Email</th>
        <th>Bids Price</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      {/* row 1 */}
      {
        bids.map((bid, index) => <tr key={index}>
        <th>
            {index + 1}
        </th>
        <td>
          <div className="flex items-center gap-3">
            <div className="avatar">
              <div className="mask mask-squircle h-12 w-12">
                <img
                  src="https://img.daisyui.com/images/profile/demo/2@94.webp"
                  alt="Avatar Tailwind CSS Component" />
              </div>
            </div>
            <div>
              <div className="font-bold">{bid.buyer_name}</div>
              <div className="text-sm opacity-50">United States</div>
            </div>
          </div>
        </td>
        <td>
          {bid.buyer_email}
        </td>
        <td>{bid.bid_price}</td>
        <th>
          <button className="btn btn-ghost btn-xs">details</button>
        </th>
      </tr>)
      }
    </tbody>
  </table>
</div>
           </div>
        </div>
    );
};

export default ProductDetails;