$('#cat-1').owlCarousel({
    items: 6,
    loop: true,
    margin: 20,
    nav: false,
    dots: false,
    autoplay: true,
    slideTransition: 'linear',
    autoplayTimeout: 2500,
    autoplaySpeed: 5000,
    autoplayHoverPause: false,
    responsive: {
        0: {
            items: 2
        },
        600: {
            items: 3
        },
        1000: {
            items: 6
        }
    }
})
$('#cat-2').owlCarousel({
    items: 6,
    loop: true,
    margin: 20,
    nav: false,
    dots: false,
    autoplay: true,
    slideTransition: 'linear',
    autoplayTimeout: 2500,
    autoplaySpeed: 5000,
    autoplayHoverPause: false,
    responsive: {
        0: {
            items: 2
        },
        600: {
            items: 3
        },
        1000: {
            items: 6
        }
    }
})
$('#cat-3').owlCarousel({
    items: 4,
    loop: false,
    margin: 20,
    nav: true,
    dots: false,
    autoplay: true,
    responsive: {
        0: {
            items: 1
        },
        600: {
            items: 2
        },
        1200: {
            items: 4
        }
    }
})
$('#cat-4').owlCarousel({
    items: 4,
    loop: false,
    margin: 20,
    nav: false,
    dots: false,
    autoplay: true,
    responsive: {
        0: {
            items: 1,
            nav: true
        },
        600: {
            items: 2,
            nav: true
        },
        1000: {
            items: 4
        }
    }
})
$('#cat-5').owlCarousel({
    items: 2,
    loop: false,
    margin: 20,
    nav: true,
    dots: false,
    autoplay: true,
    responsive: {
        0: {
            items: 1
        },
        600: {
            items: 2
        }
    }
})
$('#cat-6').owlCarousel({
    loop: true,
    autoplay: true,
    items: 1,
    dots: false,
    nav: true,
    slideTransition: 'linear',
    autoplayTimeout: 2500,
    autoplaySpeed: 3000,
    autoplayHoverPause: true,
    animateOut: 'slideOutUp',
    animateIn: 'slideInUp'
})


const swiper = new Swiper('.swiper', {
    loop: true,
    spaceBetween: 20,
    centeredSlides: true,
    autoplay: {
        delay: 3000,
        disableOnInteraction: false,
    },
    navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
    },
    breakpoints: {
        0: {
            slidesPerView: 1
        },
        800: {
            slidesPerView: 2
        }
    }
});

// Register Now button click toggle effect
document.addEventListener('DOMContentLoaded', function() {
    const registerBtn = document.querySelector('.top-right a');

    if (registerBtn) {
        registerBtn.addEventListener('click', function(e) {
            e.preventDefault();

            // Toggle active state
            this.classList.toggle('active');

            // If activated, scroll to target after animation
            if (this.classList.contains('active')) {
                setTimeout(() => {
                    const targetElement = document.querySelector(this.getAttribute('href'));
                    if (targetElement) {
                        targetElement.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }
                }, 400);
            }
        });
    }

});
