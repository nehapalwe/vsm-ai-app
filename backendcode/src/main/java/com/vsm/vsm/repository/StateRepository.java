package com.vsm.vsm.repository;
 
import com.vsm.vsm.entity.App;
import com.vsm.vsm.entity.State;
import org.springframework.data.jpa.repository.JpaRepository;
 
import java.util.List;
 
public interface StateRepository extends JpaRepository<State, String> {
 
    List<State> findByAppOrderByStateOrderAsc(App app);
 
    boolean existsByAppAndType(App app, String type);
 
    long countByApp(App app);
}