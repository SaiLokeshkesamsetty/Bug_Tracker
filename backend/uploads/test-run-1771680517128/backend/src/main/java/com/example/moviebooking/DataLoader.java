package com.example.moviebooking;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Autowired;
import com.example.moviebooking.repository.*;
import com.example.moviebooking.model.*;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataLoader implements CommandLineRunner {
    @Autowired MovieRepository movieRepo;
    @Autowired TheaterRepository theaterRepo;
    @Autowired ShowRepository showRepo;
    @Autowired UserRepository userRepo;

    @Override
    public void run(String... args) throws Exception {
        if (movieRepo.count()==0) {
            Movie m1 = movieRepo.save(new Movie(null,"The Silent Sea","Sci-Fi","A lunar expedition.",120));
            Movie m2 = movieRepo.save(new Movie(null,"Desert Storm","Action","Thrilling desert ops.",110));
            Movie m3 = movieRepo.save(new Movie(null,"Love, Again","Romance","A love story.",95));
            Theater t1 = theaterRepo.save(new Theater(null,"Central Cinema","MG Road"));
            showRepo.save(new Show(null,m1,t1,LocalDateTime.now().plusDays(1).withHour(18),150.0,100));
            showRepo.save(new Show(null,m2,t1,LocalDateTime.now().plusDays(1).withHour(21),120.0,80));
            showRepo.save(new Show(null,m3,t1,LocalDateTime.now().plusDays(2).withHour(17),100.0,60));
            userRepo.save(new User(null,"admin","admin","ADMIN"));
        }
    }
}
