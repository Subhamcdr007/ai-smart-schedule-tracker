document
.getElementById("check")
.addEventListener("click", async ()=>{

    const response=await fetch("http://127.0.0.1:8000/");

    const data=await response.json();

    document.getElementById("result").innerHTML=data.message;

});