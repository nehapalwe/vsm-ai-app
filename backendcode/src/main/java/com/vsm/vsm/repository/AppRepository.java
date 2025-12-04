package com.vsm.vsm.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.vsm.vsm.entity.App;

public interface AppRepository extends JpaRepository<App, String> {

}
