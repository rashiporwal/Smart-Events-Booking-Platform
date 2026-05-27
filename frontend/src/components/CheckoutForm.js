
import React, {useState} from 'react';

import {CardElement , useStripe , useElements} from '@stripe/react-stripe-js';

import { useNavigate } from 'react-router-dom';

import axios from 'axios';


const CheckoutForm = ({clientSecret , eventId ,tickets}) => {
    //get access to the stripe and elements instances via hooks
    const stripe = useStripe();
    const elements = useElements();

    //set up state to manage errors, processing status and payment success
    const [error , setError] = useState(null);
    const [processing , setProcessing] = useState(false);
    const [succeeded , setSucceeded] = useState(false);
    const navigate = useNavigate();

    //this is a placeholder for the form submission logic
    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!stripe || !elements || !clientSecret){
            return;
            
        }
        setProcessing(true);  //indicate that payment processing has began

       setError(null);

        //core payment logic
        const result = await stripe.confirmCardPayment(clientSecret ,{
            payment_method:{
                //we get a reference to the CardElement component
                card:elements.getElement(CardElement),
                billing_details:{
                    //In a real app,you would collect this from form fields
                    name:'test User'
                },
            },
        });

        //Handle the result of the payment attempt
        if (result.error){
            console.error(result.error.message);
            setError(result.error.message);
            setProcessing(false);     
            // setSucceeded(true);
            
            // console.log('Payment succeeded!,result.paymentIntent');
        
            
        }else{
            if (result.paymentIntent.status === 'succeeded'){
                setError(null);
                setProcessing(false);
                setSucceeded(true); //show a success message and disable the form

                console.log('Payment succeeded!',result.paymentIntent);
                
                //call backend to create order
                try{
                    const token = localStorage.getItem('token');
                    const config = {
                        headers : {
                            'Content-Type':'application/json',
                            Authorization:`Bearer ${token}`,
                        },
                    };

                    await axios.post('/api/orders',{
                        paymentIntentId : result.paymentIntent.id,
                        eventId,
                        tickets,
                    },config);

                    //Redirect to myTickets page
                    setTimeout(() => {
                        navigate('/my-tickets');
                    },2000);
                }catch(error){
                    console.error('Order creation failed:',error);
                    setError('Order creation failed.Please contact support.')
                }


            }
        }
        
    };

    //define some basic styling for the cardElement
    const cardElementOptions = {
        style: {
            base:{
                color:'#32325d',
                fontfamily: '"Helvetica Neue" , Helvetica ,sans-serif',
                fontSmoothing:'antialiased',
                fontSize:'16px',
                '::placeholder':{
                    color:'#aab7c4',
                },
            },
            invalid:{
                color:'#fa755a',
                ironColor: '#fa755a',
            },
        },
    };

    //render the form
    return (
        <form id="payment-form" onSubmit={handleSubmit}>
            <label htmlFor='card-element' style={{marginBottom:'10px' , display:'block'}}>
                Credit or debit card
            </label>
            {/* the cardElement component renders the secure card input field */}
            <CardElement id='card-element' options={cardElementOptions} />

            {/* this button will be used to submit the payment */}
            <button 
                disabled={processing || succeeded}
                id='submit'
                style={{marginTop:'20px' ,width:'100%' ,padding:'12px', fontSize:'16px' , cursor:'pointer'}}    
            >
                <span id='button-text'>
                    {processing ? 'Processing....' : 'Pay now'}
                </span>

            </button>

            

            {/* we will show any error message from stripe here */}
            {error && (
                <div id='payment-message' role='alert' style={{color:'#fa755a' , marginTop:'10px'}}>
                    {error}
                </div>
            )}

            {/* and a success message upon completion */}
            {succeeded && (
                <div style={{color:'#2ecc71' , marginTop:'10px',textAlign:'center',fontWeight:'bold'}}>
                    <p>Thank you for your purchase</p>
                    <p>Your tickets are being generated. You will be redirected shortly.</p>
                </div>
            )}
        </form>
    );
};

export default CheckoutForm;