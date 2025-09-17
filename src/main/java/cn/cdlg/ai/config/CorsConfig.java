package cn.cdlg.ai.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;
import java.util.Arrays;

@Configuration
public class CorsConfig {

    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();

        // 明确指定允许的源（生产环境建议精确配置，不要使用*）
        config.setAllowedOrigins(Arrays.asList(
                "http://localhost:5500",
                "http://127.0.0.1:5500",
                "http://localhost:3000"  // 包含之前的Node服务器地址
        ));

        // 明确指定允许的HTTP方法，更安全
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));

        // 允许的请求头
        config.setAllowedHeaders(Arrays.asList(
                "Origin", "Content-Type", "Accept", "Authorization"
        ));

        // 暴露的响应头（如果前端需要获取自定义头）
        config.setExposedHeaders(Arrays.asList("X-Requested-With", "Content-Disposition"));

        // 允许携带凭证（cookie等）
        config.setAllowCredentials(true);

        // 预检请求的缓存时间（秒），减少预检请求次数
        config.setMaxAge(3600L);

        // 配置CORS映射路径
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);

        return new CorsFilter(source);
    }
}