#ifndef NAV_WIFI_MANAGER_H
#define NAV_WIFI_MANAGER_H
#include <stdbool.h>
#include "app_config.h"
typedef struct {
    uint32_t disconnects;
    int last_reason;
} wifi_link_status_t;

esp_err_t wifi_manager_start(const app_config_t *config);
bool wifi_manager_connected(void);
bool wifi_manager_info(char ip[16], int *rssi);
wifi_link_status_t wifi_manager_link_status(void);
void wifi_manager_ota_mode(bool enabled);
#endif
