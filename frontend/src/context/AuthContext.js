
import React , {createContext,  useState , useEffect , useContext} from 'react';


import axios from 'axios';

//create the  context
const AuthContext = createContext();

//create the authProvider component

export const AuthProvider = ({ children }) => {
    const [user , setUser] = useState(()=>{
        const storedUser = localStorage.getItem('user');
        try{
            //parse the stored json.If it's invalid,it will throw an error
            return storedUser ? JSON.parse(storedUser) : null;
        }catch(error){
            console.error("Failed to parse user from localStorage" ,error);
            return null;
        }
    });
    // useEffect to handle side effects. Here, it syncs the user state with localStorage.
    useEffect(() => {
        if (user) {
            localStorage.setItem('user' , JSON.stringify(user)); // when the user state changes,we store the new user object in local storage
        }else{
            //if user logs out(user bcms null),user removed the item from localStroage
            localStorage.removeItem('user');
        }
    } ,[user]); // this effects runs whenever the user state changes

    //API fn

    //fn to handle user registration
    const register = async (name,email , password,role) =>{
        //using try//catch block to handle potential errors from API call
        try{
            const response = await axios.post('/api/users/register' , {
                name,
                email,
                password,
                role,
            });

            const {token , ...userData} = response.data;

            localStorage.setItem('token' , token);

            localStorage.setItem('user' , JSON.stringify(userData));

            //If registration is successful,the backend returns the user data
            if(response.data){
                setUser(userData);
                axios.defaults.headers.common["Authorization"] =
                  `Bearer ${token}`;

                  ////
                ;
                console.log(
                  "Token saved in localStorage:",
                  localStorage.getItem("token"),
                );

            }
        }catch(error){
            console.error('Registration failed:', error.response.data.message);
            throw error            
        }

        
    };

    //Function to handle user login
    const login = async (email ,password) => {
        try{
            const response = await axios.post('/api/users/login',{email,password});

            const {token, ...userData} = response.data;

            localStorage.setItem('token' , token);

            localStorage.setItem('user' , JSON.stringify(userData));
            if (response.data){
                //on successful login,update the user state
                setUser(userData);
                axios.defaults.headers.common["Authorization"] =
                  `Bearer ${token}`;
                  
                  console.log(
                    "Token saved in localStorage:",
                    localStorage.getItem("token"),
                  );

            }
        }catch(error){
            console.error('Login failed', error.response.data.message);
            throw error;
        }

        
        
    };

    const logout = () => {
        //logging out is as simple as setting the user state to null.
        setUser(null);
    };

    //Return the provider
    return (
        <AuthContext.Provider value={{user,register,login,logout}}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};

export default AuthContext;