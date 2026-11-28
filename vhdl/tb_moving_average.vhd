library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;
use std.env.all;

entity tb_moving_average is end entity;
architecture test of tb_moving_average is
  signal clk : std_logic := '0';
  signal rst : std_logic := '1';
  signal valid : std_logic := '0';
  signal sample, average : unsigned(7 downto 0) := (others => '0');
  type int_array is array(natural range <>) of integer;
  constant input_data : int_array := (8,16,24,32,40,48,56,64,72);
  constant expected : int_array := (1,3,6,10,15,21,28,36,44);
begin
  clk <= not clk after 5 ns;
  dut: entity work.moving_average
    port map(clk => clk, rst => rst, valid => valid,
             sample => sample, average => average);
  process
  begin
    wait until rising_edge(clk);
    wait until falling_edge(clk);
    rst <= '0'; valid <= '1';
    for i in input_data'range loop
      sample <= to_unsigned(input_data(i),8);
      wait until rising_edge(clk);
      wait for 1 ns;
      assert to_integer(average) = expected(i)
        report "Mismatch at sample " & integer'image(i) severity failure;
      wait until falling_edge(clk);
    end loop;
    report "All nine sample assertions passed" severity note;
    finish;
  end process;
end architecture;
