const API_URL = import.meta.env.REACT_APP_API_URL || "http://localhost:5000/api/query";

export async function askQuestion(question, history) {
    const response = await fetch(API_URL,{
        method : "POST",
        headers : {
            "Content-Type": "application/json"
        },
        body : JSON.stringify({
            question, 
            history,
        })
    })

    if(!response.ok){
        throw new Error(`Server returned status : ${response.status}`)
    }

    const data = await response.json()

    return data;
}