
import React , { useEffect, useState} from 'react';

const EventForm = ({
    onSubmit , initialData = null , isLoading = false, buttonText = "Submit"}) => {
        //set up state for all event fields
        const [title , setTitle] = useState('');
        const [description , setDescription] = useState('');
        const [date , setDate] = useState('');
        const [location , setLocation] = useState('');

        const [imageFile , setImageFile] = useState(null);
        const  [imagePreview , setImagePreview] = useState('');

        const [ticketTypes , setTicketTypes] = useState([{name:'' , price:'' , quantity:''}]);

        //use effect to populate the form if we in edit mode
        useEffect(() => {
            if (initialData) {
                setTitle(initialData.title);
                setDescription(initialData.description);
                setDate(new Date(initialData.date).toISOString().split('T')[0]);
                setLocation(initialData.location);
                setTicketTypes(initialData.ticketTypes);

                if (initialData.image){
                    setImagePreview(initialData.image);
                }
            }
        } , [initialData]);

        //----Handlers for the dynamic ticket types array ----handles changes for a specific ticket type's field (name , price , quantity).
        const handleTicketChange = (index , event) => {
            const newTicketTypes = ticketTypes.map((ticket , i) =>{
                if (index === i){
                    return { ...ticket , [event.target.name]: event.target.value};
                }
                return ticket;
            });
            setTicketTypes(newTicketTypes);
        };

        // adds a new,empty ticket type object to the array.
        const addTicketType = () => {
            setTicketTypes([...ticketTypes , {name:'' , price:'' , quantity:''}]);
        };

        //remove a ticket type from the array by its index
        const removeTicketType = (index) => {
            const newTicketTypes = ticketTypes.filter((_, i) => i !== index);
            setTicketTypes(newTicketTypes);
        };

        // the main submit handler
        const handleSubmit = (e) => {
            e.preventDefault();
            //sending all the form data in a structured object.
            
            let formattedDate;
            if (date.includes("-")) {
              const parts = date.split("-");
              if (parts.length === 3) {
                // Agar DD-MM-YYYY hai (first part 2 digit day)
                if (parts[0].length === 2 && parts[2].length === 4) {
                  formattedDate = new Date(
                    `${parts[2]}-${parts[1]}-${parts[0]}`,
                  ).toISOString();
                  
                  
                } else {
                  // Agar already YYYY-MM-DD hai
                  formattedDate = new Date(date).toISOString();
                }
              }
            }
            console.log("Date before submit:", date);
            console.log("Formatted Date for backend:", formattedDate);

            const validTickets = ticketTypes.filter(t =>t.name && t.price && t.quantity).map(t => ({
                name :t.name,
                price: Number(t.price),
                quantity: Number(t.quantity),
            }));
            if (validTickets.length === 0){
                alert("Please add at least one valid ticket type");
                return;
            }
            onSubmit({title , description ,date : formattedDate ,location ,ticketTypes :validTickets , imageFile,
            // image : imagePreview,
            });
        };

        const handleImageChange = (e) => {
            const file = e.target.files[0] ;
            if (file){
                setImageFile(file);
                setImagePreview(URL.createObjectURL(file));
            }else{
                setImageFile(null);
                setImagePreview('');
            }
        };

        //the JSX for our form

        return (
            <form onSubmit={handleSubmit} style={{display:'flex' , flexDirection:'column' , gap:'15px'}}>
                <div>
                    <label>Event Title</label>
                    <input type='text' value={title} onChange={(e) => setTitle(e.target.value)} 
                    minLength='3'
                    required />

                </div>
                <div>
                    <label>Description</label>
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} required
                    minLength='10'    />
                </div>

                <div>
                    <label>Date</label>
                    <input type='date' value={date} onChange={(e) => setDate(e.target.value)} required pattern='\d{4}-\d{2}-\d{2}'
                    
                    />

                </div>

                <div>
                    <label>Location</label>
                    <input type='text' value={location} onChange={(e) => setLocation(e.target.value)} required />
                </div>

                <h3 style={{marginTop :'20px' ,borderBottom:'1px solid #ccc' , paddingBottom:'10px' }}>Event banner</h3>
                <div>
                    <label>Upload Image</label>
                    <input  
                      type='file'
                      name='image'
                      accept='image/*'
                      onChange={handleImageChange}
                    />

                    {/* Display the image preview if one exists */}
                    {imagePreview  && (
                        <div style={{marginTop:'15px'}}>
                            <p>Image Preview:</p>
                            <img src={imagePreview} alt='Event Banner Preview' style={{maxWidth:'300px' , height: 'auto' ,border:'1px solid #ddd'}} />
                        </div>
                    )}
                </div>

                <h3 style={{marginTop:'20px' , borderBottom:'1px solid #ccc' , paddingBottom: '10px'}}>Ticket Types</h3>
                {ticketTypes.map((ticket,index) => (
                    <div key={index} style={{display:'flex' , gap:'10px' , alignItems:'center' , padding:'10px',border:'1px solid #eee'}}>
                        <input type='text' name='name' placeholder='Ticket Name (e.g. VIP)'  value={ticket.name} onChange={e => handleTicketChange(index , e)} required />

                        <input type='number' name='price' placeholder='Price' value={ticket.price} onChange={e => handleTicketChange(index ,e)} required min="0" />

                        <input type='number' name='quantity' placeholder='Quantity' value={ticket.quantity} onChange={e => handleTicketChange(index , e)} required min="0" />

                        
                    </div>
                    ))}
                    <button type='button' onClick={addTicketType}> + Add Ticket Type</button>

                        <button type="submit" disabled={isLoading} style={{marginTop:'20px',padding:'12px' ,fontSize:'14px',
                        maxWidth:'150px',
                        alignItems:'center',

                        }}>
                            {isLoading ? 'Saving...' : buttonText}
                        </button>
            </form>
        )
    }


export default EventForm;