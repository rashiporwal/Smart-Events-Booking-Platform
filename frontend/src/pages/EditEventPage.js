import React ,{useState , useEffect} from 'react';

import { useParams, useNavigate } from 'react-router-dom';

import axios from 'axios';
import EventForm from '../components/Eventform';

const EditEventPage = () => {
    const { eventId } = useParams();
    const navigate = useNavigate();

    const [initialData , setInitialData] = useState(null) ; 
    const [isLoading , setIsLoading] = useState(false);
    const [error , setError] = useState(null);

    //fetch the existing event data when the components loads.
    useEffect(() => {
        const fetchEvent = async () => {
            try{
                const {data} = await axios.get(`/api/events/${eventId}`);
                setInitialData(data);

            }catch(err){
                setError('Failed to fetch event data');
            }
        };
        fetchEvent();
    } , [eventId]);

    const handleUpdateEvent = async (formData) => {
        setIsLoading(true);
        setError(null);
        try{
            const {imageFile , ...eventData} = formData;
            let finalEventData = {...eventData};


            const token = localStorage.getItem('token');
            
            if (imageFile){
                const uploadFormData = new FormData();
                uploadFormData.append('image' , imageFile);

                const uploadConfig = {
                    headers :{
                        Authorization :`Bearer ${token}`,
                        'Content-Type' :'multipart/form-data',
                    },
                };

                const { data: uploadData } = await axios.post(
                  "http://localhost:5000/api/upload",
                  uploadFormData,
                  uploadConfig
                );

                finalEventData.image = uploadData.imageUrl ;
            }else{
                finalEventData.image = initialData.image;
            }

            const config = {headers: {
                Authorization : `Bearer ${token}`
            }}

            //call the updateEvent api Endpoints
            await axios.put(`/api/events/${eventId}` , finalEventData , config);
            setIsLoading(false);
            //on success,go back to the dashboard
            navigate('/organizer/dashboard');
        }catch(err){
            setError(err.response?.data?.message || 'Failed to update events.');
            setIsLoading(false);
        }
    };

    if (error) return <p style={{color:'red'}}>{error}</p>;
    if (!initialData) return <div>Loading event details....</div>


    return (
        <div style={{maxWidth : '800px' , margin:'0 auto' , padding:'20px'}}>
            <h1>Edit Event</h1>
            <EventForm 
              onSubmit={handleUpdateEvent}
              initialData={initialData}
              isLoading={isLoading}
              buttonText='Save Changes'
            />
        </div>
    );
};

export default EditEventPage;