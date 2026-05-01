// Content Editor Utility for Supabase
// Note: This file should be loaded after supabase-config.js

// Save content to Supabase
async function saveContent(pageId, sectionId, content) {
    try {
        if (typeof supabaseClient === 'undefined') {
            throw new Error('Supabase client not initialized. Make sure supabase-config.js is loaded first.');
        }
        const { data, error } = await supabaseClient
            .from('page_content')
            .upsert({
                page_id: pageId,
                section_id: sectionId,
                content: content,
                updated_at: new Date().toISOString()
            }, {
                onConflict: 'page_id,section_id'
            });

        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('Error saving content:', error);
        return { success: false, error: error.message };
    }
}

// Get content from Supabase
async function getContent(pageId, sectionId) {
    try {
        if (typeof supabaseClient === 'undefined') {
            throw new Error('Supabase client not initialized. Make sure supabase-config.js is loaded first.');
        }
        const { data, error } = await supabaseClient
            .from('page_content')
            .select('content')
            .eq('page_id', pageId)
            .eq('section_id', sectionId)
            .single();

        if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows returned
        return { success: true, content: data?.content || null };
    } catch (error) {
        console.error('Error getting content:', error);
        return { success: false, error: error.message };
    }
}

// Get all content for a page
async function getPageContent(pageId) {
    try {
        if (typeof supabaseClient === 'undefined') {
            throw new Error('Supabase client not initialized. Make sure supabase-config.js is loaded first.');
        }
        const { data, error } = await supabaseClient
            .from('page_content')
            .select('*')
            .eq('page_id', pageId);

        if (error) throw error;
        return { success: true, data: data || [] };
    } catch (error) {
        console.error('Error getting page content:', error);
        return { success: false, error: error.message };
    }
}

// Make element editable (only for admins)
async function makeEditable(element, pageId, sectionId, onSave) {
    // Check if user is authenticated
    const authenticated = await isAuthenticated();
    if (!authenticated) return;

    // Add edit button
    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn absolute top-2 right-2 bg-[#1a365d] text-white px-3 py-1 rounded text-sm hover:bg-[#234678] transition-colors z-10';
    editBtn.innerHTML = '✏️ Edit';
    editBtn.style.display = 'none';

    // Make parent relative for positioning
    if (getComputedStyle(element).position === 'static') {
        element.style.position = 'relative';
    }

    element.appendChild(editBtn);

    // Show edit button on hover
    element.addEventListener('mouseenter', () => {
        editBtn.style.display = 'block';
    });

    element.addEventListener('mouseleave', () => {
        if (!element.classList.contains('editing')) {
            editBtn.style.display = 'none';
        }
    });

    // Handle edit click
    editBtn.addEventListener('click', async () => {
        const originalContent = element.innerHTML.replace(editBtn.outerHTML, '').trim();
        
        // Create input field
        const textarea = document.createElement('textarea');
        textarea.className = 'w-full p-4 border-2 border-[#1a365d] rounded-lg min-h-[200px]';
        textarea.value = element.textContent.trim();
        
        // Replace content with textarea
        element.classList.add('editing');
        element.innerHTML = '';
        element.appendChild(textarea);
        
        // Add save/cancel buttons
        const buttonContainer = document.createElement('div');
        buttonContainer.className = 'mt-4 flex gap-2';
        
        const saveBtn = document.createElement('button');
        saveBtn.className = 'bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700';
        saveBtn.textContent = 'Save';
        
        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700';
        cancelBtn.textContent = 'Cancel';
        
        buttonContainer.appendChild(saveBtn);
        buttonContainer.appendChild(cancelBtn);
        element.appendChild(buttonContainer);
        
        // Save handler
        saveBtn.addEventListener('click', async () => {
            const newContent = textarea.value;
            const result = await saveContent(pageId, sectionId, newContent);
            
            if (result.success) {
                element.innerHTML = newContent.replace(/\n/g, '<br>');
                element.classList.remove('editing');
                if (onSave) onSave(newContent);
                editBtn.style.display = 'none';
            } else {
                alert('Error saving content: ' + result.error);
            }
        });
        
        // Cancel handler
        cancelBtn.addEventListener('click', () => {
            element.innerHTML = originalContent;
            element.appendChild(editBtn);
            element.classList.remove('editing');
            editBtn.style.display = 'none';
        });
    });
}

