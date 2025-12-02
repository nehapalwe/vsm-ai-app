package com.vsm.vsm.repository;
 
import com.vsm.vsm.entity.App;
import com.vsm.vsm.entity.Stage;
import com.vsm.vsm.entity.State;
import org.springframework.data.jpa.repository.JpaRepository;
 
import java.util.List;
 
public interface StageRepository extends JpaRepository<Stage, String> {
 
    List<Stage> findByAppOrderByOrderIndexAsc(App app);
 
    List<Stage> findByState(State state);
}
 