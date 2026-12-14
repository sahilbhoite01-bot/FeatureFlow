package com.example.productfeedback.config;

import com.example.productfeedback.model.Company;
import com.example.productfeedback.model.Feature;
import com.example.productfeedback.model.User;
import com.example.productfeedback.repository.CompanyRepository;
import com.example.productfeedback.repository.FeatureRepository;
import com.example.productfeedback.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@Configuration
@Profile("demo & !prod & !postgresql")
public class DataInitializer {

    @Bean
    CommandLineRunner initData(UserRepository userRepository,
                               CompanyRepository companyRepository,
                               FeatureRepository featureRepository,
                               PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.findByEmail("admin@platform.com").isEmpty()) {
                User admin = new User();
                admin.setName("Platform Admin");
                admin.setEmail("admin@platform.com");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole("ADMIN");
                userRepository.save(admin);
                System.out.println("Platform Admin seeded: admin@platform.com / admin123");
            }

            if (companyRepository.findByAdminEmail("admin@apple.com").isEmpty()) {
                Company company = new Company();
                company.setCompanyName("Apple Inc");
                company.setCompanyIdentifier("apple");
                company.setAdminEmail("admin@apple.com");
                company.setPassword(passwordEncoder.encode("apple123"));
                company.setDescription("Innovators of the iPhone, Mac, and world-class software ecosystems.");
                company.setLogo("https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg");
                company.setWebsite("https://www.apple.com");
                company.setCategory("Tech");
                company.setFounded("1976");
                company.setHq("Cupertino, USA");
                company.setRating(4.9);
                companyRepository.save(company);
                System.out.println("Sample Company seeded: admin@apple.com / apple123");
            }

            if (userRepository.findByEmail("admin@productfeedback.com").isEmpty()) {
                User admin2 = new User();
                admin2.setName("Product Feedback Admin");
                admin2.setEmail("admin@productfeedback.com");
                admin2.setPassword(passwordEncoder.encode("admin456"));
                admin2.setRole("ADMIN");
                userRepository.save(admin2);
                System.out.println("Platform Admin seeded: admin@productfeedback.com / admin456");
            }

            if (userRepository.findByEmail("superadmin@platform.com").isEmpty()) {
                User superAdmin = new User();
                superAdmin.setName("Super Admin");
                superAdmin.setEmail("superadmin@platform.com");
                superAdmin.setPassword(passwordEncoder.encode("superadmin123"));
                superAdmin.setRole("SUPER_ADMIN");
                userRepository.save(superAdmin);
                System.out.println("Super Admin seeded: superadmin@platform.com / superadmin123");
            }

            if (companyRepository.findByCompanyIdentifier("swiggy").isEmpty()) {
                Company c = new Company();
                c.setCompanyName("Swiggy"); c.setCompanyIdentifier("swiggy"); c.setAdminEmail("admin@swiggy.com");
                c.setPassword(passwordEncoder.encode("swiggy123"));
                c.setDescription("India's leading food delivery platform with a massive fleet of delivery partners.");
                c.setLogo("https://upload.wikimedia.org/wikipedia/commons/1/13/Swiggy_logo.png");
                c.setWebsite("https://www.swiggy.com"); c.setCategory("Food"); c.setFounded("2014");
                c.setHq("Bangalore, India"); c.setRating(4.5);
                companyRepository.save(c);
            }
            if (companyRepository.findByCompanyIdentifier("zomato").isEmpty()) {
                Company c = new Company();
                c.setCompanyName("Zomato"); c.setCompanyIdentifier("zomato"); c.setAdminEmail("admin@zomato.com");
                c.setPassword(passwordEncoder.encode("zomato123"));
                c.setDescription("A global restaurant discovery, ordering, and dining-out platform.");
                c.setLogo("https://upload.wikimedia.org/wikipedia/commons/7/75/Zomato_logo.png");
                c.setWebsite("https://www.zomato.com"); c.setCategory("Food"); c.setFounded("2008");
                c.setHq("Gurgaon, India"); c.setRating(4.3);
                companyRepository.save(c);
            }
            if (companyRepository.findByCompanyIdentifier("amazon").isEmpty()) {
                Company c = new Company();
                c.setCompanyName("Amazon"); c.setCompanyIdentifier("amazon"); c.setAdminEmail("admin@amazon.com");
                c.setPassword(passwordEncoder.encode("amazon123"));
                c.setDescription("Earth's most customer-centric company and a global ecommerce giant.");
                c.setLogo("https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg");
                c.setWebsite("https://www.amazon.com"); c.setCategory("Ecommerce"); c.setFounded("1994");
                c.setHq("Seattle, USA"); c.setRating(4.8);
                companyRepository.save(c);
            }
            if (companyRepository.findByCompanyIdentifier("uber").isEmpty()) {
                Company c = new Company();
                c.setCompanyName("Uber"); c.setCompanyIdentifier("uber"); c.setAdminEmail("admin@uber.com");
                c.setPassword(passwordEncoder.encode("uber123"));
                c.setDescription("Providing ridesharing, food delivery, and freight services worldwide.");
                c.setLogo("https://upload.wikimedia.org/wikipedia/commons/5/58/Uber_logo_2018.svg");
                c.setWebsite("https://www.uber.com"); c.setCategory("Transport"); c.setFounded("2009");
                c.setHq("San Francisco, USA"); c.setRating(4.2);
                companyRepository.save(c);
            }
            if (companyRepository.findByCompanyIdentifier("netflix").isEmpty()) {
                Company c = new Company();
                c.setCompanyName("Netflix"); c.setCompanyIdentifier("netflix"); c.setAdminEmail("admin@netflix.com");
                c.setPassword(passwordEncoder.encode("netflix123"));
                c.setDescription("The world's leading streaming entertainment service.");
                c.setLogo("https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg");
                c.setWebsite("https://www.netflix.com"); c.setCategory("OTT"); c.setFounded("1997");
                c.setHq("Los Gatos, USA"); c.setRating(4.9);
                companyRepository.save(c);
            }
            if (companyRepository.findByCompanyIdentifier("flipkart").isEmpty()) {
                Company c = new Company();
                c.setCompanyName("Flipkart"); c.setCompanyIdentifier("flipkart"); c.setAdminEmail("admin@flipkart.com");
                c.setPassword(passwordEncoder.encode("flipkart123"));
                c.setDescription("One of India's largest ecommerce marketplaces.");
                c.setLogo("https://upload.wikimedia.org/wikipedia/en/thumb/9/93/Flipkart_logo.png/220px-Flipkart_logo.png");
                c.setWebsite("https://www.flipkart.com"); c.setCategory("Ecommerce"); c.setFounded("2007");
                c.setHq("Bangalore, India"); c.setRating(4.4);
                companyRepository.save(c);
            }
            if (companyRepository.findByCompanyIdentifier("tesla").isEmpty()) {
                Company c = new Company();
                c.setCompanyName("Tesla"); c.setCompanyIdentifier("tesla"); c.setAdminEmail("admin@tesla.com");
                c.setPassword(passwordEncoder.encode("tesla123"));
                c.setDescription("Accelerating the world's transition to sustainable energy.");
                c.setLogo("https://upload.wikimedia.org/wikipedia/commons/b/bd/Tesla_Motors.svg");
                c.setWebsite("https://www.tesla.com"); c.setCategory("Transport"); c.setFounded("2003");
                c.setHq("Austin, USA"); c.setRating(4.7);
                companyRepository.save(c);
            }
            if (companyRepository.findByCompanyIdentifier("spotify").isEmpty()) {
                Company c = new Company();
                c.setCompanyName("Spotify"); c.setCompanyIdentifier("spotify"); c.setAdminEmail("admin@spotify.com");
                c.setPassword(passwordEncoder.encode("spotify123"));
                c.setDescription("Digital music, podcast, and video service with millions of songs.");
                c.setLogo("https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_with_text.svg");
                c.setWebsite("https://www.spotify.com"); c.setCategory("OTT"); c.setFounded("2006");
                c.setHq("Stockholm, Sweden"); c.setRating(4.6);
                companyRepository.save(c);
            }
            if (companyRepository.findByCompanyIdentifier("google").isEmpty()) {
                Company c = new Company();
                c.setCompanyName("Google"); c.setCompanyIdentifier("google"); c.setAdminEmail("admin@google.com");
                c.setPassword(passwordEncoder.encode("google123"));
                c.setDescription("Organizing the world's information and making it universally accessible.");
                c.setLogo("https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg");
                c.setWebsite("https://www.google.com"); c.setCategory("Tech"); c.setFounded("1998");
                c.setHq("Mountain View, USA"); c.setRating(4.8);
                companyRepository.save(c);
            }

            if (userRepository.findByEmail("user@gmail.com").isEmpty()) {
                User user = new User();
                user.setName("John Doe");
                user.setEmail("user@gmail.com");
                user.setPassword(passwordEncoder.encode("user123"));
                user.setRole("USER");
                userRepository.save(user);
                System.out.println("Sample User seeded: user@gmail.com / user123");
            }

            if (featureRepository.count() == 0) {
                List<Feature> features = List.of(
                    // Swiggy (companyId: 1)
                    createFeature("Fast Track", "Priority delivery service for urgent orders with real-time tracking.", "Food", "RELEASED", "P0", 120, 1),
                    createFeature("Swiggy One", "Premium membership with free delivery, exclusive discounts, and priority support.", "Food", "IN_PROGRESS", "P1", 89, 1),
                    createFeature("Instamart", "Quick grocery delivery within 15-30 minutes from nearby stores.", "Food", "RELEASED", "P0", 156, 1),
                    createFeature("Dineout", "Restaurant discovery and table reservation platform with exclusive deals.", "Food", "PLANNED", "P2", 45, 1),

                    // Zomato (companyId: 2)
                    createFeature("Gold Membership", "Exclusive dining membership offering 1+1 meals and special discounts.", "Food", "RELEASED", "P0", 98, 2),
                    createFeature("Hyperpure", "Farm-to-restaurant fresh ingredient supply chain platform.", "Food", "IN_PROGRESS", "P1", 67, 2),
                    createFeature("Zomato Everyday", "Affordable daily meal subscriptions for office goers and students.", "Food", "PLANNED", "P2", 34, 2),

                    // Amazon (companyId: 3)
                    createFeature("Prime Video", "Streaming service with exclusive movies, shows, and original content.", "Ecommerce", "RELEASED", "P0", 230, 3),
                    createFeature("AWS", "Cloud computing platform offering compute, storage, and AI services.", "Ecommerce", "RELEASED", "P0", 310, 3),
                    createFeature("Kindle", "E-reader and digital book platform with millions of titles.", "Ecommerce", "RELEASED", "P1", 89, 3),
                    createFeature("Alexa", "Voice assistant for smart home control, music, and information.", "Ecommerce", "IN_PROGRESS", "P1", 145, 3),

                    // Uber (companyId: 4)
                    createFeature("Uber Moto", "Affordable motorcycle rides for quick city commutes.", "Transport", "RELEASED", "P1", 76, 4),
                    createFeature("Uber Auto", "Auto-rickshaw booking with upfront pricing and GPS tracking.", "Transport", "RELEASED", "P1", 54, 4),
                    createFeature("Uber Intercity", "Long-distance intercity travel with comfortable sedan options.", "Transport", "IN_PROGRESS", "P0", 92, 4),

                    // Netflix (companyId: 5)
                    createFeature("Profiles", "Personalized user profiles with individual watch histories and recommendations.", "OTT", "RELEASED", "P0", 200, 5),
                    createFeature("Downloads", "Offline viewing of movies and shows with smart download management.", "OTT", "RELEASED", "P1", 167, 5),
                    createFeature("Spatial Audio", "Immersive audio experience with 4D sound on supported devices.", "OTT", "IN_PROGRESS", "P2", 88, 5),

                    // Flipkart (companyId: 6)
                    createFeature("SuperCoins", "Loyalty rewards program with cashback on every purchase.", "Ecommerce", "RELEASED", "P0", 112, 6),
                    createFeature("Plus Membership", "Premium membership with free delivery, early access, and extra discounts.", "Ecommerce", "RELEASED", "P1", 78, 6),
                    createFeature("Shopsy", "Social commerce platform for small sellers and resellers.", "Ecommerce", "IN_PROGRESS", "P1", 56, 6),

                    // Tesla (companyId: 7)
                    createFeature("Autopilot", "Advanced driver assistance system with lane keeping and adaptive cruise control.", "Transport", "RELEASED", "P0", 340, 7),
                    createFeature("Full Self-Driving", "Complete autonomous driving capability with city street navigation.", "Transport", "IN_PROGRESS", "P0", 290, 7),
                    createFeature("Supercharger", "High-speed charging network with 250kW fast charging stations.", "Transport", "RELEASED", "P1", 178, 7),

                    // Spotify (companyId: 8)
                    createFeature("Wrapped", "Personalized annual listening statistics and music journey review.", "OTT", "RELEASED", "P0", 256, 8),
                    createFeature("Jam Sessions", "Real-time collaborative playlist creation with friends.", "OTT", "IN_PROGRESS", "P1", 123, 8),
                    createFeature("Canvas", "Looping visual art that plays on track pages while listening.", "OTT", "RELEASED", "P2", 67, 8),

                    // Google (companyId: 9)
                    createFeature("Search", "World's most powerful search engine with AI-powered results.", "Tech", "RELEASED", "P0", 500, 9),
                    createFeature("Maps", "Navigation and mapping service with real-time traffic and street view.", "Tech", "RELEASED", "P0", 420, 9),
                    createFeature("Photos", "Cloud photo storage with smart organization and AI editing.", "Tech", "IN_PROGRESS", "P1", 180, 9),
                    createFeature("Workspace", "Collaboration suite with Docs, Sheets, Meet, and Gmail integration.", "Tech", "RELEASED", "P1", 145, 9),

                    // Apple (companyId: 10)
                    createFeature("iCloud", "Cloud storage and synchronization across all Apple devices seamlessly.", "Tech", "RELEASED", "P0", 310, 10),
                    createFeature("AirDrop", "Peer-to-peer file sharing between Apple devices with encryption.", "Tech", "RELEASED", "P1", 95, 10),
                    createFeature("FaceID", "Secure facial recognition authentication for device unlocking and payments.", "Tech", "IN_PROGRESS", "P0", 210, 10),
                    createFeature("MagSafe", "Magnetic attachment system for wireless charging and accessories.", "Tech", "RELEASED", "P2", 78, 10)
                );

                featureRepository.saveAll(features);
                System.out.println("Seeded " + features.size() + " features from project data.");
            }
        };
    }

    private Feature createFeature(String title, String description, String category,
                                   String status, String priority, int votes, long companyId) {
        Feature f = new Feature();
        f.setTitle(title);
        f.setDescription(description);
        f.setCategory(category);
        f.setStatus(status);
        f.setPriority(priority);
        f.setVotes(votes);
        f.setCompanyId(companyId);
        return f;
    }
}
