
import React from "react";

const SearchBar = ({value , onChange ,onSubmit}) => {

    const suggestions = ["music" , "workshop" ,"conference" ,"Hackathon" , "festival" , "concert"];

    return (
      <div style={{ maxWidth: "600px", margin: "20px auto" }}>
        <form
          onSubmit={onSubmit}
          style={{
            display: "flex",
            width: "100%",
            maxWidth: "600px",
            margin: "20px auto",
          }}
        >
          <input
            type="text"
            placeholder="Search events by title, description, or category..."
            value={value}
            onChange={onChange}
            style={{
              flex: 1,
              padding: "12px 15px",
              fontSize: "16px",
              border: "1px solid #ccc",
              borderRadius: "4px 0 0 4px",
            }}
          />

          <button
            type="submit"
            style={{
              padding: "12px 20px",
              fontSize: "16px",
              border: "1px solid #007bff",
              backgroundColor: "#007bff",
              color: "white",
              cursor: "pointer",
              borderRadius: "0 4px 4px 0",
            }}
          >
            Search
          </button>
        </form>

        <div style={{ fontSize: "14px", color: "#666", marginTop: "5px" }}>
          Try searching:{" "}
          {suggestions.map((s, i) => (
            <span key={i} style={{ color: "#007bff", marginRight: "8px" }}>
              {s}
            </span>
          ))}
        </div>
      </div>
    );
};

export default SearchBar;