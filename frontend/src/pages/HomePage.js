
import React, {useState , useEffect} from 'react';
import axios from 'axios';
import EventCard from '../components/EventCard';
import SearchBar from '../components/SearchBar';

const HomePage  = () => {
    const [loading,setLoading] = useState(true);
    const [events , setEvents] = useState([]);
    const [error , setError] = useState(null);
    const [searchInput , setSearchInput] = useState('');
    const [query , setQuery] = useState('');

    useEffect(() => {
        const fetchEvents = async () => {
            try{
                setLoading(true);
                const url = query ? `/api/events?keyword=${query}`:'/api/events';

                const {data} = await axios.get(url);
                setEvents(data);
                setError(null);
                // const response = await axios.get('/api/events');
                // setEvents(response.data);
            }catch(err){
                setError(err.response?.data?.message || 'Failed to fetch events.Please try again later.');
                console.error("Error fetching events:" , err);
            }finally{
                // this block always runs,whether the try or catch block was  executed.
                setLoading(false);
            }
        };
        fetchEvents();
        console.log('HomePage component has mounted.Time to fetch data!');
    } , [query])

    //  the conditional rendering logic 
    
    if (loading){
        // if we are in loading state, display a simple loading message.
        return <div>Loading events..</div>
    }

    if (error){
        // if an error occured ,display the error message.
        return <div>Error: {error}</div>
    }

    const handleSearchSubmit = (e) => {
      e.preventDefault();
      setQuery(searchInput); /// Set the query state, which will trigger the API call
      console.log(`Search submitted for : ${searchInput}`);
    }

    return (
        <div>
            
            <SearchBar  
               value={searchInput}
               onChange={(e) => setSearchInput(e.target.value)}
               onSubmit={handleSearchSubmit}
            />

            {events.length === 0 ? (
                <p>No event found.Why not be the first to create one?</p>
            ):(
                <div style={{display:'flex' , flexWrap :'wrap' , justifyContent:'center'}}>
                   {events.map((event) => (
                    <EventCard key={event._id} event={event} />
                   ))}
                </div>
            )}
        </div>
    );
};

export default HomePage;