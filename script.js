// Array of Diverse Quotes (Life, Philosophy, Humor, Science, Literature, etc.)
const quotes = [
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
    { text: "In three words I can sum up everything I've learned about life: it goes on.", author: "Robert Frost" },
    { text: "To be yourself in a world that is constantly trying to make you something else is the greatest accomplishment.", author: "Ralph Waldo Emerson" },
    { text: "Two things are infinite: the universe and human stupidity; and I'm not sure about the universe.", author: "Albert Einstein" },
    { text: "I have not failed. I've just found 10,000 ways that won't work.", author: "Thomas A. Edison" },
    { text: "It is our choices that show what we truly are, far more than our abilities.", author: "J.K. Rowling" },
    { text: "If you tell the truth, you don't have to remember anything.", author: "Mark Twain" },
    { text: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky" },
    { text: "Whether you think you can or you think you can't, you're right.", author: "Henry Ford" },
    { text: "A room without books is like a body without a soul.", author: "Marcus Tullius Cicero" },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston S. Churchill" },
    { text: "The journey of a thousand miles begins with one step.", author: "Lao Tzu" },
    { text: "Those who cannot remember the past are condemned to repeat it.", author: "George Santayana" },
    { text: "That which does not kill us makes us stronger.", author: "Friedrich Nietzsche" },
    { text: "I can't change the direction of the wind, but I can adjust my sails to always reach my destination.", author: "Jimmy Dean" },
    { text: "Keep your face always toward the sunshine—and shadows will fall behind you.", author: "Walt Whitman" },
    { text: "It is never too late to be what you might have been.", author: "George Eliot" },
    { text: "We accept the love we think we deserve.", author: "Stephen Chbosky" },
    { text: "The unexamined life is not worth living.", author: "Socrates" },
    { text: "You only live once, but if you do it right, once is enough.", author: "Mae West" },
    { text: "Be the change that you wish to see in the world.", author: "Mahatma Gandhi" },
    { text: "No one can make you feel inferior without your consent.", author: "Eleanor Roosevelt" },
    { text: "Always forgive your enemies; nothing annoys them so much.", author: "Oscar Wilde" }
];

// DOM Elements
const quoteText = document.getElementById('quoteText');
const quoteAuthor = document.getElementById('quoteAuthor');
const quoteContent = document.getElementById('quoteContent');

const newQuoteBtn = document.getElementById('newQuoteBtn');
const copyBtn = document.getElementById('copyBtn');
const shareBtn = document.getElementById('shareBtn');
const likeBtn = document.getElementById('likeBtn');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const toast = document.getElementById('toast');

const autoPlayToggle = document.getElementById('autoPlayToggle');
const progressBarContainer = document.getElementById('progressBarContainer');
const progressBar = document.getElementById('progressBar');

// State Variables
let currentQuote = null;
let likedQuotes = new Set();
let progressInterval;
const autoPlayDuration = 8000; // 8 seconds

// Core Functions
async function getQuote() {
    try {
        // Try fetching from a public quote API
        const response = await fetch('https://dummyjson.com/quotes/random');
        if (!response.ok) throw new Error('API request failed');
        const data = await response.json();
        return { text: data.quote, author: data.author, id: data.id };
    } catch (error) {
        console.error("API failed, falling back to static array", error);
        // Fallback to static array
        const randomIndex = Math.floor(Math.random() * quotes.length);
        return { 
            text: quotes[randomIndex].text, 
            author: quotes[randomIndex].author, 
            id: `static-${randomIndex}` 
        };
    }
}

function displayQuote() {
    // Start fade out
    quoteContent.classList.remove('fade-in');
    quoteContent.classList.add('fade-out');

    setTimeout(async () => {
        // Fetch new quote from API
        currentQuote = await getQuote();

        // Update DOM
        quoteText.textContent = `"${currentQuote.text}"`;
        quoteAuthor.textContent = `- ${currentQuote.author}`;

        // Update Like Button state
        if (likedQuotes.has(currentQuote.id)) {
            likeBtn.classList.add('liked');
            likeBtn.querySelector('i').classList.replace('bx-heart', 'bxs-heart');
        } else {
            likeBtn.classList.remove('liked');
            likeBtn.querySelector('i').classList.replace('bxs-heart', 'bx-heart');
        }

        // Start fade in
        quoteContent.classList.remove('fade-out');
        quoteContent.classList.add('fade-in');
        
        // Reset progress bar if auto play is on
        if(autoPlayToggle.checked) {
            resetAutoPlay();
        }

    }, 400); // Wait for fade out animation
}

// Action Functions
function copyToClipboard() {
    const textToCopy = `${quoteText.textContent} ${quoteAuthor.textContent}`;
    
    navigator.clipboard.writeText(textToCopy).then(() => {
        showToast("Quote copied to clipboard!");
    }).catch(err => {
        console.error('Failed to copy text: ', err);
        showToast("Failed to copy");
    });
}

function shareOnTwitter() {
    const text = encodeURIComponent(`${quoteText.textContent} ${quoteAuthor.textContent}`);
    const twitterUrl = `https://twitter.com/intent/tweet?text=${text}`;
    window.open(twitterUrl, '_blank');
}

function toggleLike() {
    if (!currentQuote) return;
    
    if (likedQuotes.has(currentQuote.id)) {
        likedQuotes.delete(currentQuote.id);
        likeBtn.classList.remove('liked');
        likeBtn.querySelector('i').classList.replace('bxs-heart', 'bx-heart');
    } else {
        likedQuotes.add(currentQuote.id);
        likeBtn.classList.add('liked');
        likeBtn.querySelector('i').classList.replace('bx-heart', 'bxs-heart');
        showToast("Added to favorites!");
    }
}

function toggleTheme() {
    const body = document.body;
    body.classList.toggle('dark-theme');
    
    const icon = themeToggleBtn.querySelector('i');
    if (body.classList.contains('dark-theme')) {
        icon.classList.replace('bx-moon', 'bx-sun');
    } else {
        icon.classList.replace('bx-sun', 'bx-moon');
    }
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// Auto Play Logic
function startAutoPlay() {
    progressBarContainer.classList.remove('hidden');
    
    let startTime = Date.now();
    
    progressInterval = setInterval(() => {
        const elapsedTime = Date.now() - startTime;
        const percentage = (elapsedTime / autoPlayDuration) * 100;
        
        progressBar.style.width = `${Math.min(percentage, 100)}%`;
        
        if (elapsedTime >= autoPlayDuration) {
            startTime = Date.now();
            displayQuote();
        }
    }, 50); // Update progress bar every 50ms
}

function stopAutoPlay() {
    clearInterval(progressInterval);
    progressBarContainer.classList.add('hidden');
    progressBar.style.width = '0%';
}

function resetAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
}

function handleAutoPlayToggle() {
    if (autoPlayToggle.checked) {
        startAutoPlay();
    } else {
        stopAutoPlay();
    }
}

// Event Listeners
newQuoteBtn.addEventListener('click', displayQuote);
copyBtn.addEventListener('click', copyToClipboard);
shareBtn.addEventListener('click', shareOnTwitter);
likeBtn.addEventListener('click', toggleLike);
themeToggleBtn.addEventListener('click', toggleTheme);
autoPlayToggle.addEventListener('change', handleAutoPlayToggle);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Check initial theme state to set correct icon
    const icon = themeToggleBtn.querySelector('i');
    if (document.body.classList.contains('dark-theme')) {
        icon.classList.replace('bx-moon', 'bx-sun'); // Show sun if dark mode is active
    } else {
        icon.classList.replace('bx-sun', 'bx-moon');
    }
    
    // Display first quote
    displayQuote();
});
