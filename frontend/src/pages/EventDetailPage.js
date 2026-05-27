
import axios from 'axios';
import React , {useState , useEffect} from 'react';
import { useParams } from 'react-router-dom';

import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import CheckoutForm from '../components/CheckoutForm';

const stripePromise = loadStripe(
  process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY
);

const EventDetailPage = () => {

    // using the useParams hook to get the id from the url
    const { id } = useParams();

    // set up state management, similar to the homepage component.
    const [event , setEvent] = useState(null);
    const [loading , setLoading] = useState(true);
    const [error , setError] = useState(null);

    const [ticketQuantities , setTicketQuantities] = useState(null);
    const [selectedTickets , setSelectedTickets] = useState([]);

    const [clientSecret, setClientSecret] = useState('');
    const [checkoutLoading , setCheckoutLoading] = useState(false);

    useEffect(()=>{

        const fetchEventDetails = async () => {
            try{
                setError(null);
                 // make the api call to our specific event endpoint

                
                const response = await axios.get(`/api/events/${id}`);
                setEvent(response.data); //update the component's the state with the fetched event data

                //once the event data is fetched, initialize the ticketquantities state
                const initialQuantities = response.data.ticketTypes.reduce((acc, ticket)=>{
                    acc[ticket._id] = 0;
                    return acc;
                } , {});

                setTicketQuantities(initialQuantities);
            }catch(err){
                //handle any errors that occur during fetching
                setError(err.response?.data?.message || 'Could not load event details.');
                console.error('Error fetching event details' , err);
            }finally{
                //to ensure the loading state is turned off after the attempt
                setLoading(false);
            }
        };
        

        fetchEventDetails(); //call the function to start the fetching process
    } , [id]); //the effect re-runs if the 'id' in the URL changes

    //create a handler fn to update quantities
    const handleQuantityChange = (ticketTypesId , newQuantity) => {
        //ensure the new quantity is a number and is not negative
        const quantity = Math.max(0, Number(newQuantity));

        setTicketQuantities(prevQuantities => ({
            ...prevQuantities,
            [ticketTypesId]: quantity,
        }));
    };

    const calculateTotal = () => {
        if (!event) return 0;

        //the reduce method is perfect for summing up values from an array.
        return event.ticketTypes.reduce((total , ticket) => {
            const quantity = ticketQuantities[ticket._id] || 0;
            return total + (ticket.price * quantity);
        },0);
    };

    const totalAmount = calculateTotal();


    //helper fn to format the date nicely
    const formattedDate = event ? new Date(event.date).toLocaleDateString('en-US' , {
        weekday : 'long',
        year: 'numeric',
        month : 'long',
        day: 'numeric',
        hour : '2-digit',
        minute:'2-digit',
    }) : '';
    
    const handleProceedToCheckout = async () => {
        setCheckoutLoading(true);
        setError(null);

        //filter out ticket types with 0 quantity
        const itemsToPurchase = Object.entries(ticketQuantities)
              .map(([ticketTypeId,quantity]) => ({ticketTypeId , quantity}))
              .filter(item => item.quantity > 0);

        if (itemsToPurchase.length === 0){
            setError('Please select at least one ticket.');
            setCheckoutLoading(false);
            return;
        }

        setSelectedTickets(itemsToPurchase);

        const userToken = localStorage.getItem("token");
        console.log("Token fetched from localStorage:", userToken);


        try{
            //call the backend endpoint you created to get the clientSecret
            const userToken = localStorage.getItem('token');
            const response = await axios.post('/api/orders/create-payment-intent',
                {eventId : id ,
                tickets : itemsToPurchase},
                {headers : {Authorization: `Bearer ${userToken}`}}
            );

            //store the clientSecret from the backend response in our state
            setClientSecret(response.data.clientSecret);
        }catch(err){
            setError(err.response?.data?.message || 'Failed to initialize checkout');
            console.error('Error creating payment intent:' , err);

        }finally{
            setCheckoutLoading(false);
        }
    };

    // conditional rendering for loading and errors states

    if (loading){
        return <div>Loading event details....</div>;
    }

    if (error) {
        return <div>Error:{error} </div>;
    }

    // render the detailed event info
    return (
        <div style={{maxWidth:'800px' , margin:'0 auto' , padding:'20px'}}>
            {event ? (
                <>
                <img 
                  src={event.image}
                  alt={event.title}
                  style={{ width:'100%' , height:'400px' , objectFit:'cover', borderRadius:'8px' }}
                  />
                <h1 style={{marginTop:'20px'}}>{event.title}</h1>
                <p><strong>Date and Time:</strong>{formattedDate}</p>
                <p><strong>Location:</strong>{event.location}</p>
                
                <h2 style={{ borderBottom:'1px solid #eee', paddingBottom:'10px' , marginTop:'30px'}}>About this event</h2>

                <p style={{whiteSpace:'pre-wrap'}}
                 >{event.description}</p>

                <h2 style={{borderBottom:'1px solid #eee' , paddingBottom:'10px' , marginTop:'30px'}}>Ticket</h2>

                <div style={{marginTop:'10px'}}>
                   
                        {event?.ticketTypes.map((ticket) => (
                            <div key={ticket._id} style={{display:'flex' , justifyContent:'space-between',padding:'10px' , border:'1px solid #ddd' , marginBottom:'10px' , borderRadius:'4px'}}>
                                <div>
                                    <strong>
                                        {ticket.name}
                                    </strong>
                                    <p style={{margin:'5px 0'}}>Price: ${ticket.price.toFixed(2)}</p>

                                    <p style={{margin:'5px 0' , color:'#666'}}>{ticket.quantity} available</p>
                            </div>
                            <div>
                                <label htmlFor={`quantity-${ticket._id}`} style={{marginRight : '10px'}}>Quantity:</label>
                                <input 
                                  type='number'
                                  id={`quantity-${ticket._id}`}
                                  name={`quantity-${ticket._id}`}
                                  min='0'
                                  max={ticket.quantity}
                                  value={ticketQuantities[ticket._id] || 0}
                                  onChange={(e) => handleQuantityChange(ticket._id , e.target.value)}
                                  style={{width:'60px', 
                                    padding:'5px',
                                    textAlign:'center'
                                  }}
                                />
                            </div>
                        </div>
                    ))}

                    {/* display the total amount and a checkout button */}
                    {totalAmount > 0 && (
                        <div style={{marginTop:'20px',
                          padding:'15px',
                        backgroundColor:'#f4f4f4',
                        borderRadius:'4px',
                        textAlign:'right'
                        }}>
                            <h3>Total: ${totalAmount.toFixed(2)}</h3>
                            <button
                              //the button is disabled if nothing is selected
                              onClick={handleProceedToCheckout}
                              disabled={totalAmount === 0 || checkoutLoading}
                              style={{padding:'10px 20px' , fontSize:'16px' , cursor:'pointer'}}
                            >
                                {checkoutLoading ? 'initializing...' : 'Proceed to checkout'}
                            </button>

                            {/* conditional render the entire stripe elements checkout form
                             */}
                            {clientSecret && (
                                <div style={{marginTop :'30px'}}>
                                    <h2 style={{borderBottom:'1px solid #eee' , paddingBottom:'10px'}}>
                                        Complete Your Purchase
                                    </h2>

                                    <Elements 
                                     stripe={stripePromise}
                                     options={{clientSecret}} //Pass the clientSecret to the Elements 
                                    >
                                        <CheckoutForm 
                                        eventId={id}
                                        clientSecret={clientSecret}
                                        tickets={selectedTickets}/>  
                                    </Elements>

                                </div>
                            )}
                        </div>
                    )}
                </div>
              </>
            ):(
             <h1>Event Not found</h1>
            
            )}
        </div>
    );
};

export default EventDetailPage;