// Check if content has loaded
document.addEventListener('DOMContentLoaded', () => {

    // get fields and show buttons
    const popUpFields = document.querySelectorAll('.form-pop-up'); 

    // loop through the SHOW buttons and link them to the forms by indexs
    function handleFormButtons() {

        // practicing event delegation, yay!!!
        document.addEventListener('click', (e) => {

            // check if it's the button we want
            if(e.target.classList.contains('show-form-button')) {

                // get button
                const button = e.target;

                // get data form id
                const targetFormID = button.getAttribute('data-form');

                if(targetFormID) {

                    // get the form from the document
                    const targetForm = document.getElementById(targetFormID);

                    if(targetForm) {
                        targetForm.style.display = 'block';
                    }                    
                }
            }
        })
    };


    // loop through the pop-up forms to handle the close button logic
    popUpFields.forEach(form => {
        
        const closeButton = form.querySelector('.close-form, .close-post-field');

        if (closeButton) {
            // Add event listener to CLOSE the form
            closeButton.addEventListener('click', () => {
                // Make the post field invisible
                form.style.display = 'none';
            });
        }
    });

    // hide all forms initially
    popUpFields.forEach(form => {
        form.style.display = 'none';
    });



    function handleDeleteButtons() {
    // Get all delete buttons
    document.querySelectorAll('.delete-button').forEach(button => {
        
        // Add event listener to the button
        button.addEventListener('click', () => {

            // Get button id
            const postID = button.getAttribute("post-id")

            // Fetch delete route from server
            fetch(`/posts/${postID}`, {
                method: 'DELETE'
            })
            .then(response => {

                // If response okay
                if (response.ok) {

                    // Delete the button's parent element (the blog post)
                    button.parentElement.remove();
                }
                else {
                    alert("Failed to remove post")
                }
            })
            .catch(error => {
                console.log(`Error: ${error}`);
                alert('Error');
            })
        })
    })
}

    function handleEditButtons() {

        console.log("Handle edit buttons called. ");

    // Get all edit buttons
    document.addEventListener('click', (e) => {

        if (e.target.classList.contains('edit-button')) {

            const button = e.target;
            
            // Get post ID
            const postID = button.getAttribute("post-id")

            // Check if a form already exists to prevent duplicates
            if (button.parentElement.querySelector('form')) {
                return; 
            }

            const editForm = document.createElement('form');
            
            // Generate HTML for form
            editForm.innerHTML = `
            <label for="title"></label><br>
            <input type="text" id="title" name="title" value="${button.parentElement.querySelector('.title').textContent}"><br><br>

            <label for="content">Content: </label><br>
            <textarea id="content" name="content">${button.parentElement.querySelector('.content').textContent}</textarea><br><br>

            <button type="submit">Submit change</button>
            <button type="button" class="cancel-edit">Cancel</button>
            `;

            // Append form to blog post
            button.parentElement.append(editForm);

            // Add event listener to the submit button
            editForm.addEventListener('submit', (event) => {
                
                // Prevent reloading of the page (the default)
                event.preventDefault();

                // Get the updated title and content from the edit form
                const newTitle = editForm.querySelector('input[name="title"]').value
                const newContent = editForm.querySelector('textarea[name="content"]').value

                // Fetch patch route from server
                fetch(`/posts/${postID}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                    }, 
                    // Convert the body into JSON
                    body: JSON.stringify({
                        title: newTitle,
                        content: newContent
                    })
                })
                .then(response => {

                    if(!response.ok) {

                        throw new Error(`HTTP Error: status ${response.status}`);

                    }

                    button.parentElement.querySelector('.title').textContent = newTitle;
                    button.parentElement.querySelector('.content').textContent = newContent;
                })

                // Catch errors
                .catch(error => {
                    console.log(`Error: ${error}`);
                    alert('Error');
                })
                .then(response => {
                    editForm.remove()
                })
            })
            // Check for cancel button click
            editForm.querySelector('.cancel-edit').addEventListener('click', () => {

                // Remove edit form
                editForm.remove()
            })

        }
        
    })
}

handleDeleteButtons();
handleFormButtons();
handleEditButtons();
})