
const step1 = document.getElementById('step1');
const step2 = document.getElementById('step2');
const step1Bar = document.getElementById('step1-bar');
const step2Bar = document.getElementById('step2-bar');
const nextBtn = document.getElementById('nextBtn');
const submitBtn = document.getElementById('submitBtn');
const api = "http://localhost:4000";

let fname;
let lname;
let email;
let password;
let confirmpass;


nextBtn.addEventListener('click', () => {
    // Simple validation
     fname = document.getElementById('fname').value.trim();
     lname = document.getElementById('lname').value.trim();
     email = document.getElementById('email').value.trim();
     password = document.getElementById('password').value;
     confirmpass = document.getElementById('confirmpass').value;
     console.log(fname,lname,email,password,confirmpass);

    if(!fname || !lname || !email || !password || !confirmpass){
      alert('Please fill all fields!');
      return;
    }
    if(password !== confirmpass){
      alert('Passwords do not match!');
      return;
    }

    // Move to step 2
    step1.classList.remove('active');
    step2.classList.add('active');
    step1Bar.classList.remove('active');
    step2Bar.classList.add('active');
  });

  // Submit Button
  submitBtn.addEventListener('click', async() => {
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
            if(!phone || !address){
              alert('Please fill all fields!');
              return;
            }else {
                
                try {
                    const res = await fetch(api + "/signup", {
                      method: "POST",
                      headers: {"Content-type":"application/json"},
                      body: JSON.stringify({
                        firstName: fname,
                        lastName: lname,
                        email: email,
                        password: password,
                        phone: phone,
                        address: address
                      })
                    });
                
                    if(res.ok){
                        const info = await res.json();
                      // browser ကို manually redirect
                      window.location.href = "/";
                      alert(info);
                    } else {
                      const errorText = await res.text();
                      alert("Signup မအောင်မြင်ပါ: " + errorText);
                    }
                
                  } catch(err){
                    console.error(err);
                    alert("တစ်ခုခု မှားယွင်းနေပါတယ်!");
                  }
        }});