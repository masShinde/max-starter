var deferredPrompt;

if('serviceWorker' in navigator) {
    navigator.serviceWorker
        .register('/sw.js',
            // way to set scope for service worker
            // {scope: '/help'}
        )
        .then(function(){

        });
}

window.addEventListener('beforeinstallprompt', function(event){
    event.preventDefault();
    deferredPrompt = event;
    return false;
});